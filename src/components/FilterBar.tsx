import type { FilterTab } from '../types/insight';

interface FilterBarProps {
  activeTab: FilterTab;
  onSelectTab: (tab: FilterTab) => void;
  onlyCompetitors: boolean;
  onToggleCompetitors: () => void;
}

const TABS: FilterTab[] = [
  '전체',
  '욕실업계',
  '시니어업계',
  '살균수전',
  '리빙케어',
  '브랜딩·마케팅',
  '영업전략',
  'AI 활용 팁',
];

export function FilterBar({
  activeTab,
  onSelectTab,
  onlyCompetitors,
  onToggleCompetitors,
}: FilterBarProps) {
  return (
    <section
      aria-label="인사이트 분야 및 경쟁사 필터"
      className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 mb-6"
    >
      <div
        role="tablist"
        aria-label="분야 선택"
        className="grid grid-cols-4 sm:grid-cols-4 xl:inline-flex gap-1 p-1 bg-[#EFECE4] border border-[#E6E2D8] rounded-xl w-full xl:w-auto"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab)}
              className={`min-h-[42px] px-1.5 sm:px-3.5 py-2 rounded-lg text-[11.5px] sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] focus-visible:ring-offset-1 cursor-pointer ${
                isActive
                  ? 'bg-[#DF2029] text-white shadow-xs hover:bg-[#C41922]'
                  : 'text-[#6E6D68] hover:text-[#2C2C28] hover:bg-[#FFFFFF]/70'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-end shrink-0">
        <button
          type="button"
          role="switch"
          aria-checked={onlyCompetitors}
          onClick={onToggleCompetitors}
          className="inline-flex items-center justify-between gap-3 min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#E6E2D8] hover:border-[#DF2029]/40 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] cursor-pointer w-full xl:w-auto"
        >
          <span className="text-[13px] sm:text-sm font-semibold text-[#DF2029] whitespace-nowrap shrink-0 animate-competitor-blink">
            경쟁사 소식만 보기
          </span>
          <span
            aria-hidden="true"
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
              onlyCompetitors ? 'bg-[#DF2029]' : 'bg-[#D6D1C4]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                onlyCompetitors ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </button>
      </div>
    </section>
  );
}
