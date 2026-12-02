export function RetroHeader() {
  return (
    <header className="pt-8 pb-6 sm:pt-11 sm:pb-8 text-center px-4">
      <div className="inline-flex flex-col items-center">
        <div className="inline-flex items-center justify-center px-6 py-2.5 sm:px-8 sm:py-3 rounded-2xl bg-[#FFFFFF] border-2 border-[#2C2C28] shadow-[4px_4px_0px_#DF2029] mb-4">
          <h1
            className="font-retro text-[44px] sm:text-[58px] leading-none tracking-[0.06em] select-none retro-letter-shadow"
            aria-label="세기다"
            style={{ color: '#DF2029' }}
          >
            세기다
          </h1>
        </div>

        <div className="flex flex-col items-center gap-1.5 max-w-2xl">
          <p className="text-[17px] sm:text-[19px] font-bold text-[#2C2C28] tracking-tight leading-snug text-balance">
            세비앙은 기획마케팅이 이끈다
          </p>
          <p className="text-[12.5px] sm:text-[14px] font-medium text-[#78756E] leading-relaxed text-balance">
            열 때마다 새로 만나는 오늘의 인사이트{' '}
            <span className="font-extrabold text-[#DF2029]">3가지</span>
          </p>
        </div>
      </div>
    </header>
  );
}
