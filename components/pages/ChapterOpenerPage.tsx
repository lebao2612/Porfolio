"use client";

import BookPageShell from "@/components/BookPageShell";
import {
  getPortfolioContent,
  type ChapterOpenerData,
  type Locale,
} from "@/data/portfolio";

interface ChapterOpenerPageProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  side?: "left" | "right";
  locale?: Locale;
  chapter: ChapterOpenerData;
}

export default function ChapterOpenerPage({
  id,
  pageNumber,
  totalPages,
  side = "left",
  locale = "en",
  chapter,
}: ChapterOpenerPageProps) {
  const ui = getPortfolioContent(locale).ui;
  const headerLabel =
    locale === "vi" ? `Chương ${chapter.number}` : `Chapter ${chapter.number}`;

  return (
    <BookPageShell
      id={id}
      pageNumber={pageNumber}
      totalPages={totalPages}
      side={side}
      locale={locale}
      chapter={headerLabel}
    >
      <div className="relative flex h-full flex-col">
        {/* Top-anchored chapter sinkage: identical numeral box + identical gap to eyebrow/title across all chapters */}
        <div>
          <div
            aria-hidden="true"
            data-testid="chapter-opener-numeral"
            className="font-chapter-num pointer-events-none flex h-[78px] select-none items-center text-[76px] font-bold leading-none tracking-[-0.02em] text-[#b48a4e]/[0.18] sm:h-[90px] sm:text-[88px]"
          >
            {chapter.number}
          </div>

          {/* Main Display Chapter Header */}
          <div className="mt-2.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.32em] text-[#8a6532]">
              {chapter.eyebrow}
            </p>

            <h2 className="mt-2 font-serif text-[28px] font-bold leading-[1.12] tracking-tight text-[#18181b] sm:text-[34px]">
              {chapter.title}
            </h2>

            <p className="mt-2 font-serif text-sm italic text-[#3730a3] sm:text-[15px]">
              {chapter.subtitle}
            </p>

            <div className="mt-2.5 h-[2px] w-14 bg-[#3730a3]" />

            <p className="mt-2.5 text-[12.5px] leading-[1.6] text-[#3f3f46]">
              {chapter.description}
            </p>
          </div>
        </div>

        {/* Bottom "In This Chapter" Guide */}
        <div className="mt-auto rounded-xl border border-[#b48a4e]/30 bg-[#f4ecdc]/75 p-3">
          <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a6532]">
            {ui.inThisChapter}
          </p>
          <div className="space-y-1">
            {chapter.topics.map((topic) => (
              <div
                key={topic.label}
                className="flex items-baseline justify-between gap-2 border-b border-[#18181b]/8 pb-1 last:border-b-0 last:pb-0"
              >
                <span className="shrink-0 font-mono text-[10px] font-semibold text-[#3730a3]">
                  {topic.label}
                </span>
                <span className="text-right text-[11px] text-[#27272a]">
                  {topic.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BookPageShell>
  );
}
