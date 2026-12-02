import { BUILT_IN_INSIGHTS } from '../data/builtInInsights';
import { pickFreeImage } from '../data/freeImages';
import type {
  FilterTab,
  InsightCategory,
  InsightItem,
  InsightType,
} from '../types/insight';

interface Rss2JsonItem {
  title?: string;
  pubDate?: string;
  link?: string;
  guid?: string;
  author?: string;
  thumbnail?: string;
  description?: string;
  enclosure?: {
    link?: string;
    type?: string;
  };
}

interface Rss2JsonResponse {
  status?: string;
  items?: Rss2JsonItem[];
}

interface FeedConfig {
  id:
    | 'competitor'
    | 'bathroom_living'
    | 'senior_sterilizing'
    | 'branding_sales'
    | 'ai_tips';
  query: string;
  type: InsightType;
  isCompetitor: boolean;
  defaultCategory: InsightCategory;
}

const FEEDS: FeedConfig[] = [
  {
    id: 'competitor',
    query:
      '대림바스 OR 로얄앤컴퍼니 OR 계림바스 OR 이누스 OR 아메리칸스탠다드 OR 코웨이 욕실 OR 한샘 욕실 when:60d',
    type: '경쟁사 최신 뉴스',
    isCompetitor: true,
    defaultCategory: '욕실업계',
  },
  {
    id: 'bathroom_living',
    query:
      '욕실 인테리어 OR 욕실 리모델링 OR 리빙케어 OR 홈스타일링 OR 생활가전 트렌드 when:30d',
    type: '업계 최신 뉴스',
    isCompetitor: false,
    defaultCategory: '욕실업계',
  },
  {
    id: 'senior_sterilizing',
    query:
      '시니어 케어 OR 실버산업 OR 배리어프리 OR 살균수전 OR 전해수 OR 위생가전 when:30d',
    type: '업계 최신 뉴스',
    isCompetitor: false,
    defaultCategory: '시니어업계',
  },
  {
    id: 'branding_sales',
    query:
      '브랜드 마케팅 사례 OR B2B 영업 전략 OR 리빙 유통 트렌드 OR 제품 디자인 트렌드 when:30d',
    type: '직무 인사이트 뉴스',
    isCompetitor: false,
    defaultCategory: '브랜딩·마케팅',
  },
  {
    id: 'ai_tips',
    query:
      '생성형 AI 업무 활용 OR 챗GPT 업무 팁 OR 제미나이 활용법 OR 마케터 AI 활용 when:30d',
    type: 'AI 학습 팁',
    isCompetitor: false,
    defaultCategory: 'AI 활용 팁',
  },
];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function stripHtmlAndDecode(raw: string): string {
  if (!raw) return '';
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, 'text/html');
    const text = doc.body.textContent ?? '';
    return text.replace(/\s+/g, ' ').trim();
  } catch {
    return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

function splitHeadlineAndSource(rawTitle: string): {
  headline: string;
  source: string;
} {
  const cleaned = stripHtmlAndDecode(rawTitle);
  const lastDashIdx = cleaned.lastIndexOf(' - ');
  if (lastDashIdx > 4) {
    return {
      headline: cleaned.slice(0, lastDashIdx).trim(),
      source: cleaned.slice(lastDashIdx + 3).trim(),
    };
  }
  return {
    headline: cleaned,
    source: '구글 뉴스',
  };
}

function formatYmd(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}.${mm}.${dd}`;
}

function formatKoreanDate(pubDate?: string): string {
  if (!pubDate) return '최신 뉴스';
  const parsed = new Date(pubDate.replace(/-/g, '/'));
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date(pubDate);
    if (Number.isNaN(fallback.getTime())) return '최신 뉴스';
    return formatYmd(fallback);
  }
  return formatYmd(parsed);
}

/**
 * 기사 제목·본문과 좌측 상단 카테고리 배지가 항상 정합하도록 정확하게 분류합니다.
 */
function classifyCategoryAndType(
  text: string,
  feed: FeedConfig
): { category: InsightCategory; type: InsightType } {
  const lower = text.toLowerCase();

  if (
    feed.id === 'ai_tips' ||
    /chatgpt|챗gpt|제미나이|gemini|생성형\s*ai|인공지능\s*업무|프롬프트|llm|ai\s*활용/.test(
      lower
    )
  ) {
    return { category: 'AI 활용 팁', type: 'AI 학습 팁' };
  }

  if (
    /영업|수주|b2b|납품|유통|대리점|입점|박람회|조달|판로|매출|파트너십/.test(lower)
  ) {
    return {
      category: '영업전략',
      type: feed.isCompetitor ? '경쟁사 최신 뉴스' : '영업전략 인사이트',
    };
  }

  if (/브랜딩|마케팅|리브랜딩|캠페인|광고|숏폼|콘텐츠|카피|디자인\s*트렌드/.test(lower)) {
    return {
      category: '브랜딩·마케팅',
      type: feed.isCompetitor ? '경쟁사 최신 뉴스' : '브랜딩·마케팅 인사이트',
    };
  }

  if (/살균|수전|전해수|버블|위생가전|정수|필터|샤워기|청결/.test(lower)) {
    return {
      category: '살균수전',
      type: feed.type,
    };
  }

  if (/시니어|실버|고령|노인|배리어프리|유니버설|요양|돌봄/.test(lower)) {
    return {
      category: '시니어업계',
      type: feed.type,
    };
  }

  if (/리빙케어|생활가전|홈케어|라이프스타일|홈스타일링|반려|육아|리빙/.test(lower)) {
    return {
      category: '리빙케어',
      type: feed.type,
    };
  }

  if (/욕실|바스|세면대|샤워|타일|대림바스|로얄앤컴퍼니|계림바스|이누스/.test(lower)) {
    return {
      category: '욕실업계',
      type: feed.type,
    };
  }

  return {
    category: feed.defaultCategory,
    type: feed.type,
  };
}

function extractValidThumbnail(item: Rss2JsonItem): string | null {
  const candidate = item.thumbnail || item.enclosure?.link || '';
  const isLikelyValid =
    candidate.startsWith('http') &&
    !candidate.includes('lh3.googleusercontent.com') &&
    !candidate.includes('news.google.com/api') &&
    !candidate.includes('gstatic.com');

  return isLikelyValid ? candidate : null;
}

function buildSummaryText(
  description: string,
  headline: string,
  source: string
): string {
  const cleaned = stripHtmlAndDecode(description);
  if (!cleaned || cleaned === headline || cleaned.length < 18) {
    return `${source}에서 보도한 최신 동향입니다. 원문 기사에서 세부 배경과 시장 반응을 확인해 기획·마케팅 포인트로 참고해 보세요.`;
  }
  if (cleaned.startsWith(headline)) {
    const remainder = cleaned.slice(headline.length).trim();
    if (remainder.length >= 20) {
      return remainder.length > 140 ? `${remainder.slice(0, 137)}...` : remainder;
    }
  }
  return cleaned.length > 140 ? `${cleaned.slice(0, 137)}...` : cleaned;
}

async function fetchSingleFeed(feed: FeedConfig): Promise<InsightItem[]> {
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    feed.query
  )}&hl=ko&gl=KR&ceid=KR:ko`;
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
    rssUrl
  )}`;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(endpoint, { signal: controller.signal });
    if (!response.ok) return [];
    const data = (await response.json()) as Rss2JsonResponse;
    if (data.status !== 'ok' || !Array.isArray(data.items)) return [];

    const usedUrls = new Set<string>();

    return data.items
      .filter((item) => Boolean(item.title && item.link))
      .slice(0, 10)
      .map((item, idx) => {
        const { headline, source } = splitHeadlineAndSource(item.title ?? '');
        const safeHeadline = headline.replace(/영감/g, '인사이트');
        const safeSummary = buildSummaryText(
          item.description ?? '',
          headline,
          source
        ).replace(/영감/g, '인사이트');

        const { category, type } = classifyCategoryAndType(
          `${safeHeadline} ${safeSummary}`,
          feed
        );

        const thumb = extractValidThumbnail(item);
        const assignedImage =
          thumb ?? pickFreeImage(category, feed.isCompetitor, usedUrls, true);
        usedUrls.add(assignedImage);

        return {
          id: `rss-${feed.id}-${idx}-${encodeURIComponent(item.link ?? '').slice(0, 24)}`,
          category,
          type,
          title: safeHeadline,
          summary: safeSummary,
          date: formatKoreanDate(item.pubDate),
          imageUrl: assignedImage,
          isLiveNews: true,
          isCompetitor: feed.isCompetitor,
          feedGroup: feed.id,
          source,
          articleUrl: item.link,
        };
      });
  } catch {
    return [];
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function fetchAllLiveNews(): Promise<InsightItem[]> {
  const combined: InsightItem[] = [];
  const seenTitles = new Set<string>();

  for (let i = 0; i < FEEDS.length; i++) {
    if (i > 0) {
      await sleep(260);
    }
    const items = await fetchSingleFeed(FEEDS[i]);
    for (const item of items) {
      const key = item.title.slice(0, 28);
      if (!seenTitles.has(key)) {
        seenTitles.add(key);
        combined.push(item);
      }
    }
  }

  return combined;
}

export function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function ensureDiverseImages(cards: InsightItem[]): InsightItem[] {
  const usedUrls = new Set<string>();
  return cards.map((card) => {
    const shouldRefreshImage =
      !card.imageUrl || usedUrls.has(card.imageUrl) || !card.isLiveNews;

    if (shouldRefreshImage) {
      const freshUrl = pickFreeImage(
        card.category,
        card.isCompetitor,
        usedUrls,
        true
      );
      usedUrls.add(freshUrl);
      return { ...card, imageUrl: freshUrl };
    }

    usedUrls.add(card.imageUrl);
    return card;
  });
}

export function selectThreeInsights(params: {
  liveNews: InsightItem[];
  activeTab: FilterTab;
  onlyCompetitors: boolean;
  previousIds?: string[];
}): InsightItem[] {
  const { liveNews, activeTab, onlyCompetitors, previousIds = [] } = params;
  const fullPool = [...liveNews, ...BUILT_IN_INSIGHTS];

  const matchesCategory = (item: InsightItem) =>
    activeTab === '전체' || item.category === activeTab;

  if (onlyCompetitors) {
    const liveCompetitor = fisherYatesShuffle(
      liveNews.filter((i) => i.feedGroup === 'competitor' && matchesCategory(i))
    );

    const builtInCompetitor = fisherYatesShuffle(
      BUILT_IN_INSIGHTS.filter((i) => i.isCompetitor && matchesCategory(i))
    );

    const liveCategoryFallback = fisherYatesShuffle(
      liveNews.filter((i) => matchesCategory(i))
    );
    const builtInCategoryFallback = fisherYatesShuffle(
      BUILT_IN_INSIGHTS.filter((i) => matchesCategory(i))
    );
    const anyCompetitor = fisherYatesShuffle(
      fullPool.filter((i) => i.isCompetitor)
    );

    const orderedCandidates = [
      ...prioritizeFresh(liveCompetitor, previousIds),
      ...prioritizeFresh(builtInCompetitor, previousIds),
      ...prioritizeFresh(liveCategoryFallback, previousIds),
      ...prioritizeFresh(builtInCategoryFallback, previousIds),
      ...prioritizeFresh(anyCompetitor, previousIds),
    ];

    return ensureDiverseImages(takeUnique(orderedCandidates, 3));
  }

  const matchingPool = fullPool.filter(matchesCategory);
  const shuffledFresh = fisherYatesShuffle(
    matchingPool.filter((item) => !previousIds.includes(item.id))
  );
  const shuffledPrev = fisherYatesShuffle(
    matchingPool.filter((item) => previousIds.includes(item.id))
  );

  let selected = takeUnique([...shuffledFresh, ...shuffledPrev], 3);
  if (selected.length < 3) {
    const rest = fisherYatesShuffle(
      fullPool.filter((item) => !selected.some((s) => s.id === item.id))
    );
    selected = takeUnique([...selected, ...rest], 3);
  }

  return ensureDiverseImages(selected);
}

function prioritizeFresh(items: InsightItem[], previousIds: string[]): InsightItem[] {
  const fresh = items.filter((item) => !previousIds.includes(item.id));
  const prev = items.filter((item) => previousIds.includes(item.id));
  return [...fresh, ...prev];
}

function takeUnique(items: InsightItem[], count: number): InsightItem[] {
  const result: InsightItem[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      result.push(item);
      if (result.length === count) break;
    }
  }
  return result;
}
