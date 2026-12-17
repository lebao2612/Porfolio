"use client";

import Image from "next/image";
import BookPageShell from "@/components/BookPageShell";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface InsideCoverPageProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  locale?: Locale;
  onJump: (page: number) => void;
}

export default function InsideCoverPage({
  id,
  pageNumber,
  totalPages,
  locale = "en",
  onJump,
}: InsideCoverPageProps) {
  const { profile, ui } = getPortfolioContent(locale);
  const ic = ui.insideCover;

  return (
    <BookPageShell
      id={id}
      pageNumber={pageNumber}
      totalPages={totalPages}
      side="left"
      locale={locale}
      chapter={ic.chapter}
    >
      <div className="flex h-full flex-col justify-between py-1">
        {/* Author's Note frame */}
        <div className="rounded-xl border border-[#b48a4e]/35 bg-[#f4ecdc]/75 p-4 text-center shadow-[inset_0_0_0_1px_rgba(180,138,78,0.15)]">
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-[#8a6532]">
            {ic.authorNote}
          </p>

          <div className="relative mx-auto mt-2.5 h-16 w-16 overflow-hidden rounded-full border-2 border-[#b48a4e]/55 bg-[#e7decb] shadow-sm">
            <Image
              src={profile.avatar}
              alt={`Portrait of ${profile.name}`}
              fill
              sizes="64px"
              className="object-cover"
              priority
            />
          </div>

          <h2 className="mt-2 font-serif text-xl font-bold text-[#18181b] sm:text-2xl">
            {profile.name}
          </h2>
          <p className="mt-0.5 font-serif text-xs italic text-[#52525b] sm:text-sm">
            {ic.monographLine}
          </p>
          <div className="mx-auto my-2.5 h-px w-16 bg-[#b48a4e]/40" />
          <p className="mx-auto max-w-sm text-[11.5px] leading-relaxed text-[#3f3f46]">
            &ldquo;{ic.quote}&rdquo;
          </p>
        </div>

        {/* Status badge */}
        <div className="my-2 flex items-center justify-between gap-2 rounded-lg border border-indigo-900/15 bg-indigo-950/[0.04] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#18181b]">
                {ic.openStatus}
              </p>
              <p className="truncate text-[11px] text-[#52525b]">{profile.location}</p>
            </div>
          </div>
          <button
            type="button"
            data-pageflip-ignore="true"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onJump(16);
            }}
            className="shrink-0 cursor-pointer rounded-md border border-[#3730a3]/25 bg-[#3730a3] px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#312e81]"
          >
            {ic.hireContact}
          </button>
        </div>

        {/* Reading instructions */}
        <div className="rounded-xl border border-[#18181b]/10 bg-white/55 p-3.5">
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#71717a]">
            {ic.readingGuide}
          </p>
          <div className="grid grid-cols-1 gap-1.5 text-[11.5px] text-[#3f3f46]">
            {ic.guideSteps.map((step, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#18181b]/10 bg-[#faf6ed] font-mono text-[9.5px] font-semibold text-[#3730a3]">
                  0{idx + 1}
                </span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BookPageShell>
  );
}
