import {
  Lock,
  LogOut,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { BoardPost } from '../types/insight';

interface ApiErrorPayload {
  error?: string;
}

async function fetchApiJson<T>(
  url: string,
  options?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        status: res.status,
        error:
          '게시판 서버와 연결할 수 없습니다. 공유 게시판 기능은 서버 실행 환경에서 동작합니다.',
      };
    }
    const data = (await res.json()) as T & ApiErrorPayload;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data.error || '요청을 처리하지 못했습니다.',
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      status: 0,
      error: '네트워크 연결이 원활하지 않습니다. 잠시 후 다시 시도해 주세요.',
    };
  }
}

export function AnonymousBoard() {
  const [posts, setPosts] = useState<BoardPost[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authorInput, setAuthorInput] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [notice, setNotice] = useState('');
  const [boardError, setBoardError] = useState('');

  // Admin state kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [adminConfigured, setAdminConfigured] = useState<boolean | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminName, setAdminName] = useState<string>('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminUsernameInput, setAdminUsernameInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const loadBoardPosts = useCallback(async () => {
    setIsLoadingPosts(true);
    const result = await fetchApiJson<{ posts: BoardPost[] }>('/api/board');
    if (result.ok) {
      setPosts(result.data.posts);
      setBoardError('');
    } else {
      setBoardError(result.error);
    }
    setIsLoadingPosts(false);
  }, []);

  const loadAdminStatus = useCallback(async () => {
    const result = await fetchApiJson<{
      configured: boolean;
      envConfigured: boolean;
    }>('/api/admin/status');
    if (result.ok) {
      setAdminConfigured(result.data.configured);
    }
  }, []);

  useEffect(() => {
    void loadBoardPosts();
    void loadAdminStatus();
  }, [loadBoardPosts, loadAdminStatus]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedContent = contentInput.trim();
    if (!trimmedContent) {
      setNotice('내용을 입력한 뒤 등록 버튼을 눌러주세요.');
      return;
    }

    setIsSubmitting(true);
    setNotice('');
    const result = await fetchApiJson<{ post: BoardPost }>('/api/board', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: authorInput.trim(),
        content: trimmedContent,
      }),
    });

    if (result.ok) {
      setPosts((prev) => [result.data.post, ...prev]);
      setContentInput('');
      setBoardError('');
    } else {
      setNotice(result.error);
    }
    setIsSubmitting(false);
  };

  const handleLike = async (postId: string) => {
    // Optimistic update for responsive feel, reconciled with server response
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, likes: post.likes + 1 } : post
      )
    );

    const result = await fetchApiJson<{ post: BoardPost }>(
      `/api/board/${encodeURIComponent(postId)}/like`,
      { method: 'POST' }
    );

    if (result.ok) {
      setPosts((prev) =>
        prev.map((post) => (post.id === postId ? result.data.post : post))
      );
    } else {
      // Revert on failure
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? { ...post, likes: Math.max(0, post.likes - 1) }
            : post
        )
      );
      setBoardError(result.error);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const username = adminUsernameInput.trim();
    const password = adminPasswordInput;

    if (!username || !password) {
      setAdminAuthError('관리자명과 비밀번호를 모두 입력해 주세요.');
      return;
    }

    setIsAuthenticating(true);
    setAdminAuthError('');

    const endpoint =
      adminConfigured === false ? '/api/admin/claim' : '/api/admin/login';

    const result = await fetchApiJson<{
      token: string;
      adminName: string;
      expiresAt: number;
    }>(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (result.ok) {
      setAdminToken(result.data.token);
      setAdminName(result.data.adminName);
      setAdminConfigured(true);
      setAdminPasswordInput('');
      setShowAdminPanel(false);
      setAdminAuthError('');
    } else {
      setAdminAuthError(result.error);
      if (result.status === 409) {
        // Admin was already configured/claimed concurrently
        setAdminConfigured(true);
      }
    }

    setIsAuthenticating(false);
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    setAdminName('');
    setAdminPasswordInput('');
    setAdminAuthError('');
  };

  const handleDelete = async (postId: string) => {
    if (!adminToken) return;

    const result = await fetchApiJson<{ deletedId: string }>(
      `/api/board/${encodeURIComponent(postId)}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      }
    );

    if (result.ok) {
      setPosts((prev) => prev.filter((post) => post.id !== postId));
      setBoardError('');
    } else if (result.status === 401) {
      setAdminToken(null);
      setAdminName('');
      setShowAdminPanel(true);
      setAdminAuthError('관리자 세션이 만료되었습니다. 다시 로그인해 주세요.');
    } else {
      setBoardError(result.error);
    }
  };

  return (
    <section
      aria-labelledby="anonymous-board-title"
      className="mt-12 pt-10 border-t border-[#E6E2D8]"
    >
      <div className="rounded-2xl bg-[#FFFFFF] border border-[#E6E2D8] shadow-[0_2px_14px_rgba(44,44,40,0.04)] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-1.5">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-[#DF2029]" aria-hidden="true" />
            <h2
              id="anonymous-board-title"
              className="text-lg sm:text-xl font-bold text-[#2C2C28]"
            >
              익명 게시판
            </h2>
            <span className="text-xs font-medium text-[#6E6D68] tabular-nums">
              ({posts.length})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadBoardPosts()}
              disabled={isLoadingPosts}
              aria-label="게시판 새로고침"
              className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E6E2D8] bg-[#F7F5F0] hover:bg-[#EFECE4] text-xs font-medium text-[#6E6D68] hover:text-[#2C2C28] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingPosts ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>새로고침</span>
            </button>

            {adminToken ? (
              <div className="inline-flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FDF2F2] border border-[#F5C6C8] text-xs font-semibold text-[#DF2029]">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>관리자 · {adminName}</span>
                </span>
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E6E2D8] bg-[#FFFFFF] hover:bg-[#F7F5F0] text-xs font-medium text-[#6E6D68] hover:text-[#2C2C28] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setShowAdminPanel((prev) => !prev);
                  setAdminAuthError('');
                  void loadAdminStatus();
                }}
                className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E6E2D8] bg-[#FFFFFF] hover:bg-[#F7F5F0] text-xs font-medium text-[#6E6D68] hover:text-[#2C2C28] transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>관리자 로그인</span>
              </button>
            )}
          </div>
        </div>

        <p className="text-sm text-[#6E6D68] mb-5">
          모든 팀원의 이야기가 누적 저장됩니다. 오늘 인사이트를 보며 떠오른 생각을 익명으로 자유롭게 남겨보세요.
        </p>

        {/* Inline Admin Login / Initial Claim Panel */}
        {!adminToken && showAdminPanel && (
          <form
            onSubmit={handleAdminSubmit}
            className="mb-6 rounded-xl bg-[#F7F5F0] border border-[#E6E2D8] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#DF2029]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#2C2C28]">
                  {adminConfigured === false
                    ? '최초 관리자 계정 설정'
                    : '관리자 로그인'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminPanel(false)}
                className="text-xs text-[#6E6D68] hover:text-[#2C2C28] cursor-pointer"
              >
                닫기
              </button>
            </div>

            <p className="text-xs text-[#6E6D68]">
              {adminConfigured === false
                ? '아직 관리자 계정이 등록되지 않았습니다. 사용할 관리자명과 비밀번호(4자 이상)를 설정하면 게시글 삭제 권한이 활성화됩니다.'
                : '관리자로 로그인하면 부적절하거나 정리가 필요한 게시글을 삭제할 수 있습니다.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="admin-username" className="sr-only">
                  관리자명
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  maxLength={30}
                  value={adminUsernameInput}
                  onChange={(e) => setAdminUsernameInput(e.target.value)}
                  placeholder="관리자명"
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E6E2D8] text-sm text-[#2C2C28] placeholder:text-[#A8A59E] focus:outline-none focus:border-[#DF2029]"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="sr-only">
                  비밀번호
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete={
                    adminConfigured === false ? 'new-password' : 'current-password'
                  }
                  maxLength={100}
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="비밀번호"
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E6E2D8] text-sm text-[#2C2C28] placeholder:text-[#A8A59E] focus:outline-none focus:border-[#DF2029]"
                />
              </div>

              <button
                type="submit"
                disabled={isAuthenticating}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#2C2C28] hover:bg-[#1A1A17] text-white text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60"
              >
                {isAuthenticating
                  ? '확인 중...'
                  : adminConfigured === false
                  ? '설정 후 로그인'
                  : '로그인'}
              </button>
            </div>

            {adminAuthError && (
              <p role="alert" className="text-xs font-medium text-[#DF2029]">
                {adminAuthError}
              </p>
            )}
          </form>
        )}

        {/* Anonymous Post Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="board-author" className="sr-only">
              작성자 ID (선택 입력)
            </label>
            <input
              id="board-author"
              type="text"
              maxLength={20}
              value={authorInput}
              onChange={(e) => setAuthorInput(e.target.value)}
              placeholder="작성자 ID (비워두면 '익명'으로 표시)"
              className="w-full sm:w-72 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F7F5F0] border border-[#E6E2D8] text-sm text-[#2C2C28] placeholder:text-[#A8A59E] focus:outline-none focus:border-[#DF2029] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <div>
            <label htmlFor="board-content" className="sr-only">
              게시글 내용
            </label>
            <textarea
              id="board-content"
              rows={3}
              maxLength={500}
              value={contentInput}
              onChange={(e) => {
                setContentInput(e.target.value);
                if (notice) setNotice('');
              }}
              placeholder="마음 속의 이야기를 편하게 말해보아요"
              className="w-full px-3.5 py-3 rounded-xl bg-[#F7F5F0] border border-[#E6E2D8] text-sm text-[#2C2C28] placeholder:text-[#A8A59E] leading-relaxed resize-y focus:outline-none focus:border-[#DF2029] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-h-[20px]">
              {notice && (
                <p role="status" className="text-xs font-medium text-[#DF2029]">
                  {notice}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#DF2029] hover:bg-[#C41922] active:scale-[0.98] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] focus-visible:ring-offset-2 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? '등록 중...' : '등록'}
            </button>
          </div>
        </form>

        {/* Server status notice if unreachable */}
        {boardError && (
          <p
            role="status"
            className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#FDF2F2] border border-[#F5C6C8] text-xs font-medium text-[#DF2029]"
          >
            {boardError}
          </p>
        )}

        {/* Post List */}
        <div className="mt-7 pt-6 border-t border-[#F0ECE3]">
          {isLoadingPosts && posts.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-[#F7F5F0]/70 border border-dashed border-[#E6E2D8]">
              <p className="text-sm text-[#6E6D68]">게시글을 불러오는 중입니다...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-[#F7F5F0]/70 border border-dashed border-[#E6E2D8]">
              <p className="text-sm text-[#6E6D68]">
                아직 남겨진 이야기가 없어요. 첫 번째 인사이트 메모를 남겨보세요.
              </p>
            </div>
          ) : (
            <ul className="space-y-3" aria-label="익명 게시판 목록">
              {posts.map((post) => (
                <li
                  key={post.id}
                  className="rounded-xl bg-[#F7F5F0]/75 border border-[#E6E2D8] p-4 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold text-[#2C2C28] truncate">
                        {post.author}
                      </span>
                      <span aria-hidden="true" className="text-[#A8A59E] text-xs">
                        ·
                      </span>
                      <time className="text-xs text-[#6E6D68] tabular-nums whitespace-nowrap">
                        {post.createdAt}
                      </time>
                    </div>

                    {adminToken && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(post.id)}
                        aria-label={`${post.author}님의 글 삭제`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-[#6E6D68] hover:text-[#DF2029] hover:bg-[#EFECE4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>삭제</span>
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-[#2C2C28] leading-relaxed whitespace-pre-wrap break-words mb-3">
                    {post.content}
                  </p>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void handleLike(post.id)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E6E2D8] hover:border-[#DF2029] hover:bg-[#FDF2F2] active:scale-[0.97] text-xs font-semibold text-[#2C2C28] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029]"
                    >
                      <span>좋아요 👍</span>
                      <span className="tabular-nums text-[#DF2029] font-bold">
                        {post.likes}
                      </span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
