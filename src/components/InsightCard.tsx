import {
  ArrowUpRight,
  Bath,
  Bot,
  Briefcase,
  Building2,
  Droplets,
  HeartHandshake,
  Home,
  Lightbulb,
  Megaphone,
  Newspaper,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { pickFreeImage } from '../data/freeImages';
import type { InsightCategory, InsightItem, InsightType } from '../types/insight';

interface InsightCardProps {
  item: InsightItem;
  animationDelayMs?: number;
}

function CategoryFallbackIcon({ category }: { category: InsightCategory }) {
  switch (category) {
    case '욕실업계':
      return <Bath className="w-10 h-10 text-white/95" strokeWidth={1.6} />;
    case '시니어업계':
      return <HeartHandshake className="w-10 h-10 text-white/95" strokeWidth={1.6} />;
    case '살균수전':
      return <Droplets className="w-10 h-10 text-white/95" strokeWidth={1.6} />;
    case '리빙케어':
      return <Home className="w-10 h-10 text-white/95" strokeWidth={1.6} />;
    case '브랜딩·마케팅':
      return <Megaphone className="w-10 h-10 text-white/95" strokeWidth={1.6} />;
    case '영업전략':
      return <TrendingUp className="w-10 h-10 text-white/95" strokeWidth={1.6} />;
    case 'AI 활용 팁':
      return <Bot className="w-10 h-10 text-white/95" strokeWidth={1.6} />;
  }
}

function TypeIcon({ type }: { type: InsightType }) {
  switch (type) {
    case '경쟁사 최신 뉴스':
      return <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case '업계 최신 뉴스':
      return <Newspaper className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case '브랜딩·마케팅 인사이트':
      return <Megaphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case '영업전략 인사이트':
      return <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'AI 학습 팁':
      return <Bot className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case '직무 인사이트 뉴스':
      return <Briefcase className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
}

const CATEGORY_BADGE_STYLES: Record<InsightCategory, string> = {
  욕실업계: 'bg-[#E0F2FE]/95 text-[#0369A1] border-[#7DD3FC]',
  시니어업계: 'bg-[#FEF3C7]/95 text-[#B45309] border-[#FCD34D]',
  살균수전: 'bg-[#CCFBF1]/95 text-[#0F766E] border-[#5EEAD4]',
  리빙케어: 'bg-[#DCFCE7]/95 text-[#15803D] border-[#86EFAC]',
  '브랜딩·마케팅': 'bg-[#FEE2E2]/95 text-[#DF2029] border-[#FCA5A5]',
  영업전략: 'bg-[#E0E7FF]/95 text-[#3730A3] border-[#A5B4FC]',
  'AI 활용 팁': 'bg-[#F3E8FF]/95 text-[#7E22CE] border-[#D8B4FE]',
};

export function InsightCard({ item, animationDelayMs = 0 }: InsightCardProps) {
  const [imgSrc, setImgSrc] = useState<string>(item.imageUrl);
  const [fallbackAttempted, setFallbackAttempted] = useState<boolean>(false);
  const [imageError, setImageError] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(item.imageUrl);
    setFallbackAttempted(false);
    setImageError(false);
  }, [item.id, item.imageUrl]);

  const handleImageError = () => {
    if (!fallbackAttempted) {
      const backupUrl = pickFreeImage(
        item.category,
        item.isCompetitor,
        new Set(imgSrc ? [imgSrc] : []),
        true
      );
      setFallbackAttempted(true);
      setImgSrc(backupUrl);
      return;
    }
    setImageError(true);
  };

  return (
    <article
      style={{ animationDelay: `${animationDelayMs}ms` }}
      className="animate-card-in group rounded-2xl bg-[#FFFFFF] border border-[#E6E2D8] shadow-[0_2px_14px_rgba(44,44,40,0.05)] overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-[0_6px_22px_rgba(44,44,40,0.08)]"
    >
      {/* Top 16:9 Image Region */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#EFECE4]">
        {!imageError && imgSrc ? (
          <img
            src={imgSrc}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#DF2029] to-[#9E161D] flex flex-col items-center justify-center gap-2 px-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/25">
              <CategoryFallbackIcon category={item.category} />
            </div>
            <span className="text-xs font-medium text-white/95 tracking-wide">
              {item.category}
            </span>
          </div>
        )}

        {/* Top-left Category Badge (distinct color per category) */}
        <span
          className={`absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border shadow-xs backdrop-blur-xs ${CATEGORY_BADGE_STYLES[item.category]}`}
        >
          {item.category}
        </span>
      </div>

      {/* Middle Text Region */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mb-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold ${
              item.isCompetitor
                ? 'bg-[#EFECE4] text-[#2C2C28]'
                : 'bg-[#FDF2F2] text-[#DF2029]'
            }`}
          >
            <TypeIcon type={item.type} />
            <span>{item.type}</span>
          </span>
          <span aria-hidden="true" className="text-[#A8A59E] text-xs">
            ·
          </span>
          <time className="text-xs text-[#6E6D68] tabular-nums">{item.date}</time>
        </div>

        <h2 className="text-[17px] sm:text-lg font-bold text-[#2C2C28] leading-snug mb-2.5 text-balance line-clamp-2">
          {item.title}
        </h2>

        <p className="text-sm text-[#6E6D68] leading-relaxed line-clamp-3">
          {item.summary}
        </p>
      </div>

      {/* Bottom Action / Hint Region (No Copy Button) */}
      <div className="px-5 pb-5 pt-3.5 border-t border-[#F0ECE3] mt-auto">
        {item.isLiveNews && item.articleUrl ? (
          <div className="flex items-center justify-between gap-3 min-h-[36px]">
            <span className="text-xs font-medium text-[#6E6D68] truncate">
              출처 · {item.source || '구글 뉴스'}
            </span>
            <a
              href={item.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#DF2029] hover:text-[#B81820] whitespace-nowrap shrink-0 py-1.5 px-2.5 rounded-lg bg-[#FDF2F2] hover:bg-[#FBE6E7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029]"
            >
              <span>원문 기사 보기</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="rounded-xl bg-[#EFECE4]/70 border border-[#E6E2D8] px-3.5 py-2.5">
              <p className="text-[11px] font-bold text-[#DF2029] mb-0.5">
                {item.category === 'AI 활용 팁'
                  ? '바로 써먹는 AI 적용 팁'
                  : '기획마케팅팀 적용 힌트'}
              </p>
              <p className="text-xs text-[#2C2C28] leading-relaxed">
                {item.marketingHint}
              </p>
            </div>
            {item.relatedUrl && (
              <div className="flex items-center justify-between gap-3 min-h-[32px]">
                <span className="text-xs font-medium text-[#6E6D68] truncate">
                  참고 · {item.relatedSource || '유관 자료'}
                </span>
                <a
                  href={item.relatedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#DF2029] hover:text-[#B81820] whitespace-nowrap shrink-0 py-1 px-2.5 rounded-lg bg-[#FDF2F2] hover:bg-[#FBE6E7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029]"
                >
                  <span>유관 링크 보기</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
