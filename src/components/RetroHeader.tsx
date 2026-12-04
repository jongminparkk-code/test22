import { useEffect, useState } from 'react';

const TITLE_TEXT = '세기다';
const TYPING_INTERVAL_MS = 120;
const COMPLETE_PAUSE_MS = 2000;

export function RetroHeader() {
  const [charCount, setCharCount] = useState<number>(0);

  useEffect(() => {
    const delay =
      charCount < TITLE_TEXT.length ? TYPING_INTERVAL_MS : COMPLETE_PAUSE_MS;

    const timerId = window.setTimeout(() => {
      setCharCount((prev) => (prev < TITLE_TEXT.length ? prev + 1 : 0));
    }, delay);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [charCount]);

  const displayedTitle = TITLE_TEXT.slice(0, charCount);

  return (
    <header className="pt-8 pb-6 sm:pt-11 sm:pb-8 text-center px-4">
      <div className="inline-flex flex-col items-center">
        <div className="inline-flex items-center justify-center h-[68px] sm:h-[86px] min-w-[208px] sm:min-w-[268px] px-6 sm:px-8 rounded-2xl bg-[#FFFFFF] border-2 border-[#2C2C28] shadow-[4px_4px_0px_#DF2029] mb-4">
          <h1
            className="font-retro text-[44px] sm:text-[58px] h-[48px] sm:h-[62px] inline-flex items-center justify-center leading-none tracking-[0.06em] select-none retro-letter-shadow text-[#DF2029]"
            aria-label={TITLE_TEXT}
          >
            <span aria-hidden="true">{displayedTitle}</span>
          </h1>
        </div>

        <div className="flex flex-col items-center gap-1.5 max-w-2xl">
          <div className="h-[30px] sm:h-[34px] flex items-center justify-center">
            <p className="text-[17px] sm:text-[19px] font-bold text-[#2C2C28] tracking-tight leading-none whitespace-nowrap animate-tagline-pulse">
              세비앙은 기획마케팅이 이끈다
            </p>
          </div>
          <p className="text-[12.5px] sm:text-[14px] font-medium text-[#78756E] leading-relaxed text-balance">
            열 때마다 새로 만나는 오늘의 인사이트{' '}
            <span className="font-extrabold text-[#DF2029]">3가지</span>
          </p>
        </div>
      </div>
    </header>
  );
}
