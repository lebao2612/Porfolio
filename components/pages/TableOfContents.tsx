"use client";

import BookPageShell from "@/components/BookPageShell";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface TOCProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  locale?: Locale;
  onPageJump: (page: number) => void;
}

export default function TableOfContents({
  id,
  pageNumber,
  totalPages,
  locale = "en",
  onPageJump,
}: TOCProps) {
  const { chapters, ui } = getPortfolioContent(locale);

  return (
    <BookPageShell
      id={id}
      pageNumber={pageNumber}
      totalPages={totalPages}
      side="right"
      locale={locale}
      chapter={ui.toc.chapter}
    >
      <div className="flex h-full flex-col justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8a6532]">
            {ui.toc.eyebrow}
          </p>
          <h2 className="mt-0.5 font-serif text-2xl font-bold tracking-tight text-[#18181b] sm:text-3xl">
            {ui.toc.title}
          </h2>
          <div className="mt-2 h-[2px] w-12 bg-[#3730a3]" />
        </div>

        <nav aria-label="Book chapters" className="my-auto space-y-1 py-1">
          {chapters.map((ch) => (
            <button
              key={ch.number}
              type="button"
              data-pageflip-ignore="true"
              data-chapter-number={ch.number}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onPageJump(ch.page);
              }}
              className="group flex w-full cursor-pointer items-baseline gap-3 rounded-xl border border-transparent px-2.5 py-2 text-left transition-all duration-200 hover:border-[#3730a3]/20 hover:bg-white/80 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-[#3730a3]/40"
            >
              <span className="font-mono text-xs font-semibold text-[#3730a3]">
                {ch.number}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-base font-semibold text-[#18181b] transition-colors group-hover:text-[#3730a3]">
                    {ch.title}
                  </span>
                  <span className="hidden flex-1 border-b border-dotted border-[#18181b]/25 sm:inline-block" />
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#52525b]">
                  {ch.subtitle}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs font-semibold text-[#71717a] transition-colors group-hover:text-[#3730a3]">
                p.{String(ch.page - 1).padStart(2, "0")}
              </span>
            </button>
          ))}
        </nav>

        <div className="flex items-center justify-between rounded-lg border border-[#18181b]/10 bg-[#f3ebda]/70 px-3.5 py-2 text-[11px] text-[#52525b]">
          <span>{ui.toc.clickHint}</span>
          <span className="font-mono font-medium text-[#3730a3]">
            {totalPages} {ui.toc.pagesUnit}
          </span>
        </div>
      </div>
    </BookPageShell>
  );
}
