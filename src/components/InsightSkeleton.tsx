export function InsightSkeleton() {
  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      aria-label="오늘의 인사이트를 불러오는 중"
      aria-busy="true"
    >
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="rounded-2xl bg-[#FFFFFF] border border-[#E6E2D8] shadow-[0_2px_12px_rgba(44,44,40,0.04)] overflow-hidden flex flex-col animate-pulse"
        >
          <div className="aspect-video w-full bg-[#EFECE4]" />
          <div className="p-5 flex-1 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="h-5 w-24 rounded-md bg-[#FDF2F2]" />
              <div className="h-4 w-16 rounded bg-[#EFECE4]" />
            </div>
            <div className="space-y-2 mt-1">
              <div className="h-5 w-full rounded bg-[#EFECE4]" />
              <div className="h-5 w-3/4 rounded bg-[#EFECE4]" />
            </div>
            <div className="space-y-2 mt-1">
              <div className="h-3.5 w-full rounded bg-[#F3F0E8]" />
              <div className="h-3.5 w-11/12 rounded bg-[#F3F0E8]" />
              <div className="h-3.5 w-2/3 rounded bg-[#F3F0E8]" />
            </div>
            <div className="mt-auto pt-3 border-t border-[#F0ECE3]">
              <div className="h-10 w-full rounded-xl bg-[#EFECE4]/70" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
