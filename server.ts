import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

dotenv.config();

interface BoardPost {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  likes: number;
}

interface StoredAdminCredential {
  adminName: string;
  passwordSalt: string;
  passwordHash: string;
  claimedAt: string;
}

interface BoardStore {
  posts: BoardPost[];
  admin: StoredAdminCredential | null;
}

interface AdminTokenPayload {
  sub: string;
  role: 'admin';
  exp: number;
}

function resolvePort(): number {
  const portFlagIndex = process.argv.indexOf('--port');
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const cliPort = Number(process.argv[portFlagIndex + 1]);
    if (Number.isInteger(cliPort) && cliPort > 0) {
      return cliPort;
    }
  }
  const envPort = Number(process.env.PORT);
  return Number.isInteger(envPort) && envPort > 0 ? envPort : 3000;
}

const PORT = resolvePort();
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'board-store.json');
const MAX_POSTS = 2000;
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// In-memory random fallback when ADMIN_SESSION_SECRET is not provided in env
const SESSION_SECRET: Buffer = process.env.ADMIN_SESSION_SECRET
  ? crypto.createHash('sha256').update(process.env.ADMIN_SESSION_SECRET).digest()
  : crypto.randomBytes(32);

// Lightweight in-memory rate limiting for admin login attempts
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 15;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

let storeLock: Promise<void> = Promise.resolve();

function withStoreLock<T>(task: () => Promise<T> | T): Promise<T> {
  const next = storeLock.then(() => task());
  storeLock = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function ensureStoreDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStore(): BoardStore {
  ensureStoreDir();
  if (!fs.existsSync(STORE_PATH)) {
    return { posts: [], admin: null };
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<BoardStore>;
    const posts = Array.isArray(parsed.posts)
      ? parsed.posts.filter(
          (item): item is BoardPost =>
            typeof item?.id === 'string' &&
            typeof item?.author === 'string' &&
            typeof item?.content === 'string' &&
            typeof item?.createdAt === 'string' &&
            typeof item?.likes === 'number' &&
            Number.isFinite(item.likes) &&
            item.likes >= 0
        )
      : [];

    const rawAdmin = parsed.admin;
    const admin =
      rawAdmin &&
      typeof rawAdmin.adminName === 'string' &&
      typeof rawAdmin.passwordSalt === 'string' &&
      typeof rawAdmin.passwordHash === 'string' &&
      typeof rawAdmin.claimedAt === 'string'
        ? rawAdmin
        : null;

    return { posts, admin };
  } catch {
    return { posts: [], admin: null };
  }
}

function writeStore(store: BoardStore): void {
  ensureStoreDir();
  const tmpPath = path.resolve(
    DATA_DIR,
    `board-store.${process.pid}.${Date.now()}.tmp`
  );
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function formatNowKst(): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? '00';
  return `${get('year')}.${get('month')}.${get('day')} ${get('hour')}:${get('minute')}`;
}

function getEnvAdminConfig(): {
  configured: boolean;
  adminName: string;
  adminPassword: string;
} {
  const adminName = (process.env.ADMIN_NAME ?? '').trim();
  const adminPassword = process.env.ADMIN_PASSWORD ?? '';
  return {
    configured: adminName.length > 0 && adminPassword.length > 0,
    adminName,
    adminPassword,
  };
}

function timingSafeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function verifyPasswordScrypt(
  password: string,
  saltHex: string,
  expectedHashHex: string
): boolean {
  const derived = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

function signAdminToken(adminName: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload: AdminTokenPayload = {
    sub: adminName,
    role: 'admin',
    exp: expiresAt,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString(
    'base64url'
  );
  const sigB64 = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return { token: `${payloadB64}.${sigB64}`, expiresAt };
}

function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) {
    return null;
  }
  const expectedSigB64 = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf-8');
  const expectedBuf = Buffer.from(expectedSigB64, 'utf-8');
  if (sigBuf.length !== expectedBuf.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8')
    ) as Partial<AdminTokenPayload>;
    if (
      parsed.role !== 'admin' ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return { sub: parsed.sub, role: 'admin', exp: parsed.exp };
  } catch {
    return null;
  }
}

function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: '관리자 인증이 필요합니다.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: '관리자 세션이 만료되었거나 유효하지 않습니다.' });
    return;
  }
  res.locals.adminName = payload.sub;
  next();
}

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

function checkLoginRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    return true;
  }
  return entry.count < MAX_LOGIN_ATTEMPTS;
}

function recordLoginFailure(key: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearLoginFailures(key: string): void {
  loginAttempts.delete(key);
}

async function createApp(): Promise<express.Express> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  // Prevent browser caching of API endpoints
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Get all accumulated posts (newest first)
  app.get('/api/board', async (_req, res) => {
    try {
      const store = await withStoreLock(() => readStore());
      res.json({ posts: store.posts });
    } catch {
      res.status(500).json({ error: '게시글을 불러오는 중 오류가 발생했습니다.' });
    }
  });

  // Create a new anonymous post
  app.post('/api/board', async (req, res) => {
    const rawAuthor = typeof req.body?.author === 'string' ? req.body.author : '';
    const rawContent = typeof req.body?.content === 'string' ? req.body.content : '';

    const cleanContent = rawContent.trim();
    if (cleanContent.length === 0 || cleanContent.length > 500) {
      res
        .status(400)
        .json({ error: '내용은 1자 이상 500자 이하로 입력해 주세요.' });
      return;
    }

    const cleanAuthor = rawAuthor.trim().slice(0, 20) || '익명';
    const newPost: BoardPost = {
      id: `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      author: cleanAuthor,
      content: cleanContent,
      createdAt: formatNowKst(),
      likes: 0,
    };

    try {
      await withStoreLock(() => {
        const store = readStore();
        store.posts = [newPost, ...store.posts].slice(0, MAX_POSTS);
        writeStore(store);
      });
      res.status(201).json({ post: newPost });
    } catch {
      res.status(500).json({ error: '게시글을 저장하는 중 오류가 발생했습니다.' });
    }
  });

  // Increment like count on a post
  app.post('/api/board/:id/like', async (req, res) => {
    const postId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!/^[a-zA-Z0-9_-]{4,64}$/.test(postId)) {
      res.status(400).json({ error: '유효하지 않은 게시글 ID입니다.' });
      return;
    }

    try {
      const updated = await withStoreLock(() => {
        const store = readStore();
        const target = store.posts.find((post) => post.id === postId);
        if (!target) {
          return null;
        }
        target.likes += 1;
        writeStore(store);
        return target;
      });

      if (!updated) {
        res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
        return;
      }
      res.json({ post: updated });
    } catch {
      res.status(500).json({ error: '좋아요 반영 중 오류가 발생했습니다.' });
    }
  });

  // Check whether admin credentials are configured (env or one-time claimed)
  app.get('/api/admin/status', async (_req, res) => {
    try {
      const envAdmin = getEnvAdminConfig();
      const store = await withStoreLock(() => readStore());
      res.json({
        configured: envAdmin.configured || store.admin !== null,
        envConfigured: envAdmin.configured,
      });
    } catch {
      res.status(500).json({ error: '관리자 상태를 확인할 수 없습니다.' });
    }
  });

  // Verify current Bearer session
  app.get('/api/admin/session', requireAdminAuth, (_req, res) => {
    res.json({ authenticated: true, adminName: res.locals.adminName });
  });

  // One-time first-run admin credential claim when env vars are not yet configured
  app.post('/api/admin/claim', async (req, res) => {
    const envAdmin = getEnvAdminConfig();
    if (envAdmin.configured) {
      res
        .status(409)
        .json({ error: '환경 변수로 관리자가 이미 설정되어 있습니다. 로그인을 이용해 주세요.' });
      return;
    }

    const username =
      typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';

    if (username.length === 0 || username.length > 30) {
      res.status(400).json({ error: '관리자명을 1~30자로 입력해 주세요.' });
      return;
    }
    if (password.length < 4 || password.length > 100) {
      res.status(400).json({ error: '비밀번호는 4자 이상 입력해 주세요.' });
      return;
    }

    try {
      const result = await withStoreLock(() => {
        const store = readStore();
        if (store.admin !== null) {
          return { conflict: true as const };
        }
        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHash = hashPasswordScrypt(password, salt);
        store.admin = {
          adminName: username,
          passwordSalt: salt,
          passwordHash,
          claimedAt: new Date().toISOString(),
        };
        writeStore(store);
        return { conflict: false as const, adminName: username };
      });

      if (result.conflict) {
        res
          .status(409)
          .json({ error: '관리자 계정이 이미 등록되어 있습니다. 로그인을 이용해 주세요.' });
        return;
      }

      const { token, expiresAt } = signAdminToken(result.adminName);
      res.status(201).json({
        token,
        expiresAt,
        adminName: result.adminName,
      });
    } catch {
      res.status(500).json({ error: '관리자 계정 설정 중 오류가 발생했습니다.' });
    }
  });

  // Admin login
  app.post('/api/admin/login', async (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkLoginRateLimit(clientKey)) {
      res
        .status(429)
        .json({ error: '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.' });
      return;
    }

    const username =
      typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: '관리자명과 비밀번호를 모두 입력해 주세요.' });
      return;
    }

    try {
      const envAdmin = getEnvAdminConfig();
      let authenticatedName: string | null = null;

      if (envAdmin.configured) {
        const nameOk = timingSafeEqualString(username, envAdmin.adminName);
        const pwOk = timingSafeEqualString(password, envAdmin.adminPassword);
        if (nameOk && pwOk) {
          authenticatedName = envAdmin.adminName;
        }
      } else {
        const store = await withStoreLock(() => readStore());
        if (!store.admin) {
          res.status(400).json({ error: '아직 관리자 계정이 설정되지 않았습니다.' });
          return;
        }
        const nameOk = timingSafeEqualString(username, store.admin.adminName);
        const pwOk = verifyPasswordScrypt(
          password,
          store.admin.passwordSalt,
          store.admin.passwordHash
        );
        if (nameOk && pwOk) {
          authenticatedName = store.admin.adminName;
        }
      }

      if (!authenticatedName) {
        recordLoginFailure(clientKey);
        res.status(401).json({ error: '관리자명 또는 비밀번호가 올바르지 않습니다.' });
        return;
      }

      clearLoginFailures(clientKey);
      const { token, expiresAt } = signAdminToken(authenticatedName);
      res.json({ token, expiresAt, adminName: authenticatedName });
    } catch {
      res.status(500).json({ error: '로그인 처리 중 오류가 발생했습니다.' });
    }
  });

  // Admin-only post deletion
  app.delete('/api/board/:id', requireAdminAuth, async (req, res) => {
    const postId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!/^[a-zA-Z0-9_-]{4,64}$/.test(postId)) {
      res.status(400).json({ error: '유효하지 않은 게시글 ID입니다.' });
      return;
    }

    try {
      const removed = await withStoreLock(() => {
        const store = readStore();
        const prevLength = store.posts.length;
        store.posts = store.posts.filter((post) => post.id !== postId);
        if (store.posts.length === prevLength) {
          return false;
        }
        writeStore(store);
        return true;
      });

      if (!removed) {
        res.status(404).json({ error: '이미 삭제되었거나 존재하지 않는 게시글입니다.' });
        return;
      }

      res.json({ deletedId: postId });
    } catch {
      res.status(500).json({ error: '게시글 삭제 중 오류가 발생했습니다.' });
    }
  });

  // Ensure unmatched /api/* routes return JSON 404 instead of SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: '요청하신 API 경로를 찾을 수 없습니다.' });
  });

  // Frontend serving (Vite dev middleware in dev, static dist/ in production)
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return app;
}

createApp()
  .then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Segida server listening on http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start Segida server:', err);
    process.exit(1);
  });
