"use client";

import { useState, type MouseEvent } from "react";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface FrontCoverProps {
  id: string;
  locale?: Locale;
  onOpen: () => void;
  onOpenReader?: () => void;
}

export default function FrontCover({
  id,
  locale = "en",
  onOpen,
  onOpenReader,
}: FrontCoverProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const { profile, ui } = getPortfolioContent(locale);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 6,
      ry: (x - 0.5) * 8,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  return (
    <div id={id} data-density="hard" className="w-full h-full">
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        className="relative h-full w-full transition-transform duration-300 ease-out"
        style={{
          transform: `perspective(1400px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Hardcover board with realistic spine & layered right page-edge thickness */}
        <div
          className="relative flex h-full w-full flex-col overflow-hidden rounded-r-[18px] rounded-l-[6px] border border-[#d4b075]/25 bg-gradient-to-br from-[#14192d] via-[#0c1020] to-[#080a14] text-white"
          style={{
            boxShadow:
              "0 30px 70px rgba(0,0,0,0.65), 8px 8px 0 -2px #dcd4c2, 11px 11px 0 -3px #b8ae99, inset 0 1px 0 rgba(255,255,255,0.12)",
          }}
        >
          {/* Cloth / leather micro-grain */}
          <div className="paper-grain pointer-events-none absolute inset-0 opacity-20" />

          {/* Dynamic specular sheen following cursor */}
          <div
            className="pointer-events-none absolute inset-0 opacity-45 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle 280px at ${tilt.gx}% ${tilt.gy}%, rgba(212, 176, 117, 0.16), rgba(129, 140, 248, 0.08) 45%, transparent 75%)`,
            }}
          />

          {/* Bound 3D Spine Hinge on left */}
          <div
            className="pointer-events-none absolute left-0 top-0 bottom-0 w-7"
            style={{
              background:
                "linear-gradient(to right, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.45) 36%, rgba(255,255,255,0.08) 54%, rgba(0,0,0,0.35) 75%, transparent 100%)",
            }}
          />
          <div className="pointer-events-none absolute left-7 top-0 bottom-0 w-px bg-[#d4b075]/20" />

          {/* Debossed foil frame */}
          <div className="pointer-events-none absolute inset-y-5 left-10 right-5 rounded-r-xl rounded-l-sm border border-[#d4b075]/25" />
          <div className="pointer-events-none absolute inset-y-6 left-11 right-6 rounded-r-lg rounded-l-sm border border-white/5" />

          {/* Cover Content */}
          <div className="relative z-10 flex h-full flex-col justify-between px-9 py-5 sm:px-14 sm:py-10">
            {/* Top Edition Stamp */}
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.24em] text-[#d4b075]/80">
              <span>{profile.edition}</span>
              <span>{ui.runningHeaderVolume}</span>
            </div>

            {/* Center Emblem & Title */}
            <div className="my-auto flex flex-col items-center text-center">
              <div className="mb-3 flex items-center gap-3 sm:mb-6">
                <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#d4b075]/60 sm:w-12" />
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4b075]/40 bg-[#d4b075]/10 shadow-[0_0_24px_rgba(212,176,117,0.15)] sm:h-12 sm:w-12">
                  <svg
                    className="h-5 w-5 text-[#e5c994] sm:h-6 sm:w-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" strokeLinecap="round" strokeLinejoin="round" />
                    <path
                      d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#d4b075]/60 sm:w-12" />
              </div>

              <p className="mb-1 text-[11px] font-mono uppercase tracking-[0.3em] text-indigo-300/80 sm:mb-2 sm:text-xs">
                {ui.frontCover.monograph}
              </p>

              <h1 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {profile.name}
              </h1>

              <p className="mt-1.5 font-serif text-base italic text-[#e5c994] sm:mt-3 sm:text-xl">
                {profile.title}
              </p>

              <div className="my-3 h-px w-20 bg-gradient-to-r from-transparent via-white/25 to-transparent sm:my-5" />

              <p className="max-w-xs text-xs leading-relaxed text-slate-300/85 sm:text-sm">
                {profile.tagline}
              </p>
              <p className="mt-1.5 font-mono text-[10.5px] tracking-wider text-indigo-300/75 sm:mt-2 sm:text-[11px]">
                {profile.stackLine}
              </p>

              {/* Interactive CTA */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:mt-7">
                <button
                  type="button"
                  data-pageflip-ignore="true"
                  data-testid="open-book-btn"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpen();
                  }}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#d4b075]/45 bg-gradient-to-r from-[#d4b075] to-[#b88f4c] px-5 py-2.5 text-xs font-semibold text-[#0b0e18] shadow-[0_14px_34px_rgba(212,176,117,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-[#d4b075]/60 sm:px-6 sm:py-3 sm:text-sm"
                >
                  <span>{ui.frontCover.openBook}</span>
                  <svg
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {onOpenReader && (
                  <button
                    type="button"
                    data-pageflip-ignore="true"
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenReader();
                    }}
                    className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10 sm:inline-flex"
                  >
                    {ui.frontCover.quickRead}
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Cover Metadata */}
            <div className="flex items-center justify-start border-t border-white/10 pt-2.5 text-[10.5px] font-mono text-slate-400 sm:pt-3 sm:text-[11px]">
              <span>{profile.location}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
