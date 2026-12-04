import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  pickInitialEntryTrio,
  pickRandomEntry,
  type QuoteCardEntry,
} from '../data/quotes';

type CardKind = 'insight' | 'quote' | 'action';

interface CardSlotConfig {
  kind: CardKind;
  menuTitle: string;
}

const SECTION_TITLE = '오늘의 명언';
const TITLE_TYPING_INTERVAL_MS = 200;
const TITLE_PAUSE_MS = 2000;

const CARD_CONFIGS: [CardSlotConfig, CardSlotConfig, CardSlotConfig] = [
  { kind: 'insight', menuTitle: '인사이트' },
  { kind: 'quote', menuTitle: '명언' },
  { kind: 'action', menuTitle: '업무에 반영해보세요' },
];

function MenuIcon({ kind }: { kind: CardKind }) {
  switch (kind) {
    case 'insight':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="w-8 h-8 sm:w-11 sm:h-11"
        >
          <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
          <path d="M9 18h6" />
          <path d="M10 22h4" />
        </svg>
      );
    case 'quote':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="w-8 h-8 sm:w-11 sm:h-11"
        >
          <path d="M9.983 4v6.391c0 5.004-3.231 8.37-7.983 9.409l-.995-2.051c2.132-.817 3.495-3.138 3.495-5.149H1.5V4h8.483zm12.517 0v6.391c0 5.004-3.248 8.37-8 9.409l-.996-2.051c2.133-.817 3.496-3.138 3.496-5.149h-3V4h8.5z" />
        </svg>
      );
    case 'action':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="w-8 h-8 sm:w-11 sm:h-11"
        >
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      );
  }
}

function ColoredShuffleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="w-4 h-4 shrink-0"
    >
      <path d="m18 14 4 4-4 4" stroke="#DF2029" />
      <path d="m18 2 4 4-4 4" stroke="#F59E0B" />
      <path
        d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"
        stroke="#F59E0B"
      />
      <path d="M2 6h1.972a4 4 0 0 1 3.6 2.2" stroke="#DF2029" />
      <path
        d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"
        stroke="#DF2029"
      />
    </svg>
  );
}

export function DailyQuotesSection() {
  const [titleCharCount, setTitleCharCount] = useState<number>(0);
  const [entries, setEntries] = useState<
    [QuoteCardEntry, QuoteCardEntry, QuoteCardEntry]
  >(() => pickInitialEntryTrio());
  const [flipped, setFlipped] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const lastPointerTypeRef = useRef<'mouse' | 'touch'>('mouse');

  useEffect(() => {
    const delay =
      titleCharCount < SECTION_TITLE.length
        ? TITLE_TYPING_INTERVAL_MS
        : TITLE_PAUSE_MS;

    const timerId = window.setTimeout(() => {
      setTitleCharCount((prev) =>
        prev < SECTION_TITLE.length ? prev + 1 : 0
      );
    }, delay);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [titleCharCount]);

  const displayedSectionTitle = SECTION_TITLE.slice(0, titleCharCount);

  const drawForCard = (index: number) => {
    setEntries((prev) => {
      const excludeIds = prev.map((e) => e.id);
      const nextEntry = pickRandomEntry(excludeIds);
      const next: [QuoteCardEntry, QuoteCardEntry, QuoteCardEntry] = [
        prev[0],
        prev[1],
        prev[2],
      ];
      next[index] = nextEntry;
      return next;
    });
  };

  const handlePointerEnter = (
    index: number,
    e: PointerEvent<HTMLButtonElement>
  ) => {
    if (e.pointerType !== 'mouse') {
      lastPointerTypeRef.current = 'touch';
      return;
    }
    lastPointerTypeRef.current = 'mouse';
    drawForCard(index);
    setFlipped((prev) => {
      const next: [boolean, boolean, boolean] = [...prev] as [
        boolean,
        boolean,
        boolean,
      ];
      next[index] = true;
      return next;
    });
  };

  const handlePointerLeave = (
    index: number,
    e: PointerEvent<HTMLButtonElement>
  ) => {
    if (e.pointerType !== 'mouse') return;
    setFlipped((prev) => {
      const next: [boolean, boolean, boolean] = [...prev] as [
        boolean,
        boolean,
        boolean,
      ];
      next[index] = false;
      return next;
    });
  };

  const handleClick = (index: number) => {
    if (lastPointerTypeRef.current === 'mouse') {
      drawForCard(index);
      setFlipped((prev) => {
        const next: [boolean, boolean, boolean] = [...prev] as [
          boolean,
          boolean,
          boolean,
        ];
        next[index] = true;
        return next;
      });
      return;
    }

    setFlipped((prev) => {
      const willOpen = !prev[index];
      if (willOpen) {
        drawForCard(index);
      }
      const next: [boolean, boolean, boolean] = [...prev] as [
        boolean,
        boolean,
        boolean,
      ];
      next[index] = willOpen;
      return next;
    });
  };

  const handleShuffleAll = () => {
    setEntries(pickInitialEntryTrio());
    setFlipped([false, false, false]);
  };

  const getBackContent = (kind: CardKind, entry: QuoteCardEntry) => {
    switch (kind) {
      case 'insight':
        return { main: entry.insight, sub: null };
      case 'quote':
        return { main: `“${entry.quote}”`, sub: `— ${entry.author}` };
      case 'action':
        return { main: entry.action, sub: null };
    }
  };

  return (
    <section
      aria-labelledby="daily-quotes-title"
      className="mt-12 pt-10 border-t border-[#E6E2D8]"
    >
      <div className="rounded-2xl bg-[#EFECE4]/65 border border-[#E6E2D8] p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h2
              id="daily-quotes-title"
              aria-label={SECTION_TITLE}
              className="relative inline-block text-[20px] sm:text-[22px] font-bold text-[#2C2C28] leading-snug"
            >
              {/* Invisible full-width placeholder prevents surrounding layout shift */}
              <span aria-hidden="true" className="invisible select-none">
                {SECTION_TITLE}
              </span>
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 whitespace-nowrap"
              >
                {displayedSectionTitle}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#6E6D68] mt-1">
              카드에 마우스를 올리거나 눌러 확인해보세요
            </p>
          </div>

          <button
            type="button"
            onClick={handleShuffleAll}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E6E2D8] hover:border-[#DF2029] active:scale-[0.98] text-xs font-semibold text-[#2C2C28] whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] cursor-pointer"
          >
            <ColoredShuffleIcon />
            <span>3장 모두 새로 뽑기</span>
          </button>
        </div>

        {/* 3 Horizontal Flip Cards */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
          {CARD_CONFIGS.map((config, index) => {
            const isCardFlipped = flipped[index];
            const entry = entries[index];
            const back = getBackContent(config.kind, entry);

            return (
              <button
                key={config.kind}
                type="button"
                onPointerDown={(e) => {
                  lastPointerTypeRef.current =
                    e.pointerType === 'mouse' ? 'mouse' : 'touch';
                }}
                onPointerEnter={(e) => handlePointerEnter(index, e)}
                onPointerLeave={(e) => handlePointerLeave(index, e)}
                onClick={() => handleClick(index)}
                aria-pressed={isCardFlipped}
                aria-label={`${config.menuTitle} 카드. ${
                  isCardFlipped
                    ? back.main
                    : '카드를 누르거나 마우스를 올리면 내용이 표시됩니다.'
                }`}
                className="quote-perspective group block w-full h-[184px] sm:h-[212px] text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF2029] focus-visible:ring-offset-2 rounded-2xl"
              >
                <div
                  style={{
                    transform: isCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                  className="quote-flipper relative w-full h-full"
                >
                  {/* Front Face: Large Icon + Menu Name */}
                  <div className="quote-face absolute inset-0 w-full h-full rounded-2xl bg-[#FFFFFF] border border-[#E6E2D8] shadow-[0_2px_12px_rgba(44,44,40,0.05)] p-3 sm:p-5 flex flex-col items-center justify-center gap-2.5 sm:gap-3.5">
                    <div className="w-13 h-13 sm:w-18 sm:h-18 rounded-2xl bg-[#FDF2F2] border border-[#F5C6C8] text-[#DF2029] flex items-center justify-center">
                      <MenuIcon kind={config.kind} />
                    </div>
                    <span className="text-[12px] sm:text-base font-bold text-[#2C2C28] leading-snug break-keep">
                      {config.menuTitle}
                    </span>
                  </div>

                  {/* Back Face: Content Only */}
                  <div className="quote-face quote-face-back absolute inset-0 w-full h-full rounded-2xl bg-[#FFFFFF] border-2 border-[#DF2029]/75 shadow-[0_6px_20px_rgba(223,32,41,0.1)] p-3 sm:p-6 flex flex-col items-center justify-center overflow-y-auto">
                    <p className="text-[11.5px] sm:text-[15px] font-semibold text-[#2C2C28] leading-relaxed break-keep">
                      {back.main}
                    </p>
                    {back.sub && (
                      <span className="mt-2 text-[10.5px] sm:text-xs font-medium text-[#6E6D68]">
                        {back.sub}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
