import { Shuffle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DailyQuotesSection } from './components/DailyQuotesSection';
import { FilterBar } from './components/FilterBar';
import { InsightCard } from './components/InsightCard';
import { InsightSkeleton } from './components/InsightSkeleton';
import { RetroHeader } from './components/RetroHeader';
import { fetchAllLiveNews, selectThreeInsights } from './services/rssService';
import type { FilterTab, InsightItem } from './types/insight';

export default function App() {
  const [activeTab, setActiveTab] = useState<FilterTab>('전체');
  const [onlyCompetitors, setOnlyCompetitors] = useState<boolean>(false);
  const [liveNews, setLiveNews] = useState<InsightItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [cards, setCards] = useState<InsightItem[]>([]);
  const [drawKey, setDrawKey] = useState<number>(1);
  const previousIdsRef = useRef<string[]>([]);

  const refreshCards = useCallback(
    (newsPool: InsightItem[], tab: FilterTab, competitorsOnly: boolean) => {
      const next = selectThreeInsights({
        liveNews: newsPool,
        activeTab: tab,
        onlyCompetitors: competitorsOnly,
        previousIds: previousIdsRef.current,
      });
      previousIdsRef.current = next.map((c) => c.id);
      setCards(next);
      setDrawKey((prev) => prev + 1);
    },
    []
  );

  useEffect(() => {
    const currentUrl = `${window.location.origin}${window.location.pathname}`;
    const ogImageUrl = `${window.location.origin}/og-image.jpg`;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    const setMeta = (attr: 'property' | 'name', key: string, value: string) => {
      let meta = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, key);
        document.head.appendChild(meta);
      }
      meta.content = value;
    };

    setMeta('property', 'og:url', currentUrl);
    setMeta('property', 'og:image', ogImageUrl);
    setMeta('name', 'twitter:image', ogImageUrl);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      setIsLoading(true);
      const fetched = await fetchAllLiveNews();
      if (!isMounted) return;
      setLiveNews(fetched);
      refreshCards(fetched, '전체', false);
      setIsLoading(false);
    }

    init();

    return () => {
      isMounted = false;
    };
  }, [refreshCards]);

  const handleSelectTab = (tab: FilterTab) => {
    setActiveTab(tab);
    if (!isLoading) {
      refreshCards(liveNews, tab, onlyCompetitors);
    }
  };

  const handleToggleCompetitors = () => {
    const nextValue = !onlyCompetitors;
    setOnlyCompetitors(nextValue);
    if (!isLoading) {
      refreshCards(liveNews, activeTab, nextValue);
    }
  };

  const handleDrawAgain = () => {
    if (isLoading) return;
    refreshCards(liveNews, activeTab, onlyCompetitors);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#2C2C28]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex flex-col">
        <RetroHeader />

        <main className="flex-1">
          <FilterBar
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onlyCompetitors={onlyCompetitors}
            onToggleCompetitors={handleToggleCompetitors}
          />

          {isLoading ? (
            <InsightSkeleton />
          ) : (
            <div
              key={drawKey}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              aria-live="polite"
            >
              {cards.map((item, idx) => (
                <InsightCard
                  key={`${drawKey}-${item.id}`}
                  item={item}
                  animationDelayMs={idx * 55}
                />
              ))}
            </div>
          )}

          {/* Centered CTA Button */}
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={handleDrawAgain}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 rounded-2xl bg-[#DF2029] hover:bg-[#C41922] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm sm:text-base font-semibold shadow-[0_4px_14px_rgba(223,32,41,0.22)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0] cursor-pointer"
            >
              <Shuffle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>다른 인사이트 랜덤 뽑기</span>
            </button>
          </div>

          <DailyQuotesSection />
        </main>

        <footer className="py-8 mt-4 text-center">
          <p className="text-xs text-[#6E6D68]">
            연습용 예시 페이지 · 세비앙 기획마케팅팀 인사이트 보드
          </p>
        </footer>
      </div>
    </div>
  );
}
