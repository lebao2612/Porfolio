"use client";

import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface FlipbookControlsProps {
  currentPage: number;
  totalPages: number;
  locale?: Locale;
  onPrev: () => void;
  onNext: () => void;
  onPageJump: (page: number) => void;
  disabled?: boolean;
}

export default function FlipbookControls({
  currentPage,
  totalPages,
  locale = "en",
  onPrev,
  onNext,
  onPageJump,
  disabled,
}: FlipbookControlsProps) {
  const innerTotal = Math.max(1, totalPages - 2);
  const isFrontCover = currentPage === 1;
  const isBackCover = currentPage === totalPages;
  const innerPageNumber = currentPage - 1;
  const cUi = getPortfolioContent(locale).ui.controls;

  return (
    <div className="mt-3 flex flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#0e1322]/85 px-3 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <button
          type="button"
          onClick={onPrev}
          disabled={disabled || currentPage <= 1}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-200 transition-all duration-200 hover:border-[#d4b075]/45 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Previous page"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true">
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* Cover + numbered inner pages (01..16) + Back */}
        <div
          className="hidden items-center gap-1 sm:flex"
          role="navigation"
          aria-label="Page jump"
        >
          <button
            type="button"
            onClick={() => onPageJump(1)}
            disabled={disabled || isFrontCover}
            className={`h-8 cursor-pointer rounded-lg px-2.5 font-mono text-[11px] font-semibold transition-all duration-200 ${
              isFrontCover
                ? "bg-[#d4b075] text-[#0b0e18] shadow-[0_4px_14px_rgba(212,176,117,0.35)]"
                : "bg-white/[0.04] text-slate-300/80 hover:bg-white/12 hover:text-white"
            } disabled:cursor-default`}
            aria-label="Go to front cover"
            aria-current={isFrontCover ? "page" : undefined}
            data-book-page="1"
          >
            {cUi.cover}
          </button>

          {Array.from({ length: innerTotal }, (_, i) => i + 1).map((innerNum) => {
            const bookSlot = innerNum + 1;
            const active = bookSlot === currentPage;
            return (
              <button
                key={innerNum}
                type="button"
                onClick={() => onPageJump(bookSlot)}
                disabled={disabled || active}
                className={`h-8 w-7 cursor-pointer rounded-lg font-mono text-xs font-semibold transition-all duration-200 ${
                  active
                    ? "bg-[#d4b075] text-[#0b0e18] shadow-[0_4px_14px_rgba(212,176,117,0.35)]"
                    : "bg-white/[0.04] text-slate-300/80 hover:bg-white/12 hover:text-white"
                } disabled:cursor-default`}
                aria-label={`Go to page ${innerNum}`}
                aria-current={active ? "page" : undefined}
                data-book-page={bookSlot}
              >
                {innerNum}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onPageJump(totalPages)}
            disabled={disabled || isBackCover}
            className={`h-8 cursor-pointer rounded-lg px-2.5 font-mono text-[11px] font-semibold transition-all duration-200 ${
              isBackCover
                ? "bg-[#d4b075] text-[#0b0e18] shadow-[0_4px_14px_rgba(212,176,117,0.35)]"
                : "bg-white/[0.04] text-slate-300/80 hover:bg-white/12 hover:text-white"
            } disabled:cursor-default`}
            aria-label="Go to back cover"
            aria-current={isBackCover ? "page" : undefined}
            data-book-page={totalPages}
          >
            {cUi.back}
          </button>
        </div>

        {/* Compact counter */}
        <div className="flex items-center gap-1 px-2 font-mono text-xs text-slate-300 sm:border-l sm:border-white/10 sm:pl-3">
          {isFrontCover ? (
            <span className="font-semibold text-[#e5c994]">{cUi.cover}</span>
          ) : isBackCover ? (
            <span className="font-semibold text-[#e5c994]">{cUi.back}</span>
          ) : (
            <>
              <span className="font-semibold text-[#e5c994]">
                {String(innerPageNumber).padStart(2, "0")}
              </span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-400">{String(innerTotal).padStart(2, "0")}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={disabled || currentPage >= totalPages}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-200 transition-all duration-200 hover:border-[#d4b075]/45 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Next page"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2" aria-hidden="true">
            <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <p className="hidden items-center gap-2 text-[11px] font-mono text-slate-400/75 [@media(min-height:820px)]:flex">
        <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px]">←</kbd>
        <span>{cUi.prev}</span>
        <span className="text-slate-600">·</span>
        <span>{cUi.hint}</span>
        <span className="text-slate-600">·</span>
        <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px]">→</kbd>
        <span>{cUi.next}</span>
      </p>
    </div>
  );
}
