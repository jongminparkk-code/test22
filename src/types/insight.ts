export type InsightCategory =
  | '욕실업계'
  | '시니어업계'
  | '살균수전'
  | '리빙케어'
  | '브랜딩·마케팅'
  | '영업전략'
  | 'AI 활용 팁';

export type FilterTab = '전체' | InsightCategory;

export type InsightType =
  | '경쟁사 최신 뉴스'
  | '업계 최신 뉴스'
  | '브랜딩·마케팅 인사이트'
  | '영업전략 인사이트'
  | 'AI 학습 팁'
  | '직무 인사이트 뉴스'
  | '실무 인사이트';

export interface InsightItem {
  id: string;
  category: InsightCategory;
  type: InsightType;
  title: string;
  summary: string;
  date: string;
  imageUrl: string;
  isLiveNews: boolean;
  isCompetitor: boolean;
  feedGroup?:
    | 'competitor'
    | 'bathroom_living'
    | 'senior_sterilizing'
    | 'branding_sales'
    | 'ai_tips'
    | 'builtin';
  source?: string;
  articleUrl?: string;
  marketingHint?: string;
  relatedUrl?: string;
  relatedSource?: string;
}

export interface BoardPost {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  likes: number;
}
