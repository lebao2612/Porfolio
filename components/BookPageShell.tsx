"use client";

import React from "react";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface BookPageShellProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  side: "left" | "right";
  chapter?: string;
  locale?: Locale;
  children: React.ReactNode;
  className?: string;
  density?: "soft" | "hard";
}

export default function BookPageShell({
  id,
  pageNumber,
  totalPages,
  side,
  chapter,
  locale = "en",
  children,
  className = "",
  density = "soft",
}: BookPageShellProps) {
  const isLeft = side === "left";
  const ui = getPortfolioContent(locale).ui;

  return (
    <div id={id} data-density={density} className="w-full h-full">
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-br from-[#fcf9f2] via-[#f8f3e8] to-[#f1e9d8] text-[#18181b] ${
          isLeft
            ? "rounded-l-[14px] rounded-r-none border-y border-l border-[#d8ceb8]"
            : "rounded-r-[14px] rounded-l-none border-y border-r border-[#d8ceb8]"
        } ${className}`}
        style={{
          boxShadow: isLeft
            ? "inset -1px 0 0 rgba(24,24,27,0.08), inset 3px 0 6px rgba(255,255,255,0.7)"
            : "inset 1px 0 0 rgba(24,24,27,0.08), inset -3px 0 6px rgba(255,255,255,0.7)",
        }}
      >
        {/* Subtle archival paper fiber */}
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-multiply" />

        {/* Outer stacked page edge thickness */}
        <div
          className={`pointer-events-none absolute top-1 bottom-1 w-[7px] opacity-80 ${
            isLeft ? "left-0 page-stack-left border-r border-black/10" : "right-0 page-stack-right border-l border-black/10"
          }`}
        />

        {/* Center book spine gutter crease & curvature shadow */}
        <div
          className={`pointer-events-none absolute top-0 bottom-0 w-10 ${
            isLeft ? "right-0 gutter-shadow-left" : "left-0 gutter-shadow-right"
          }`}
        />

        {/* Subtle inner ruled frame */}
        <div
          className={`pointer-events-none absolute inset-y-3 border-[#b48a4e]/15 ${
            isLeft ? "left-4 right-3 border-l border-y rounded-l-lg" : "left-3 right-4 border-r border-y rounded-r-lg"
          }`}
        />

        {/* Page layout: Running Header -> Fixed Page Body -> Outer Folio */}
        <div
          className={`relative z-10 flex h-full min-h-0 flex-col pt-5 pb-4 ${
            isLeft ? "pl-7 pr-8 sm:pl-8 sm:pr-10" : "pl-8 pr-7 sm:pl-10 sm:pr-8"
          }`}
        >
          {/* Running Header */}
          <header className="mb-3 flex shrink-0 items-center justify-between border-b border-[#18181b]/10 pb-2 text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717a]">
            {isLeft ? (
              <>
                <span className="font-semibold text-[#3730a3]/80">{ui.runningHeaderLeft}</span>
                <span>{chapter ?? "2026"}</span>
              </>
            ) : (
              <>
                <span>{chapter ?? "Software Engineering"}</span>
                <span className="font-semibold text-[#3730a3]/80">{ui.runningHeaderVolume}</span>
              </>
            )}
          </header>

          {/* Main Content (no inner scrollbars on desktop book pages) */}
          <div className="book-scroll min-h-0 flex-1 overflow-y-auto md:overflow-hidden pr-1 md:pr-0">
            {children}
          </div>

          {/* Outer Bottom Folio */}
          <footer
            className={`mt-3 flex shrink-0 items-center border-t border-[#18181b]/10 pt-2 text-[11px] font-mono text-[#71717a] ${
              isLeft ? "justify-start" : "justify-end"
            }`}
          >
            <span className="font-semibold tracking-wider text-[#18181b]">
              {String(pageNumber).padStart(2, "0")}
              <span className="mx-1 text-[#a1a1aa]">/</span>
              <span className="text-[#71717a]">{String(totalPages).padStart(2, "0")}</span>
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
