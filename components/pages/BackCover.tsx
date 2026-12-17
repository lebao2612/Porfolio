"use client";

import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface BackCoverProps {
  id: string;
  locale?: Locale;
  onCloseBook: () => void;
}

export default function BackCover({
  id,
  locale = "en",
  onCloseBook,
}: BackCoverProps) {
  const { profile, ui } = getPortfolioContent(locale);
  const bUi = ui.backCover;

  const socials = [
    {
      label: "Email",
      href: `mailto:${profile.email}`,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 6h16v12H4z" />
          <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: "GitHub",
      href: profile.github,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M9 19c-4 1.5-4-2-5-2" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M15 22v-3.5a3 3 0 0 0-.8-2.2c2.6-.3 5.4-1.2 5.4-6A4.6 4.6 0 0 0 18.4 7a4.3 4.3 0 0 0-.1-3s-1-.3-3.3 1.2a11.5 11.5 0 0 0-6 0C6.7 3.7 5.7 4 5.7 4a4.3 4.3 0 0 0-.1 3 4.6 4.6 0 0 0-1.2 3.3c0 4.8 2.8 5.7 5.4 6a3 3 0 0 0-.8 2.2V22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      label: "Phone",
      href: profile.phoneHref,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path
            d="M6.5 4.5c.8-.8 2-.8 2.8 0l1.4 1.4c.8.8.8 2 0 2.8l-1 1c.9 2 2.5 3.6 4.5 4.5l1-1c.8-.8 2-.8 2.8 0l1.4 1.4c.8.8.8 2 0 2.8l-1 1c-1 1-2.5 1.3-3.8.8-4.3-1.6-7.7-5-9.3-9.3-.5-1.3-.2-2.8.8-3.8l1-1Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      label: "Location",
      href: profile.addressUrl,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 21s5-5.5 5-10a5 5 0 0 0-10 0c0 4.5 5 10 5 10Z" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="11" r="1.6" />
        </svg>
      ),
    },
  ];

  return (
    <div id={id} data-density="hard" className="w-full h-full">
      <div
        className="relative flex h-full w-full flex-col overflow-hidden rounded-l-[18px] rounded-r-[6px] border border-[#d4b075]/25 bg-gradient-to-bl from-[#14192d] via-[#0c1020] to-[#080a14] text-white"
        style={{
          boxShadow:
            "0 30px 70px rgba(0,0,0,0.65), -8px 8px 0 -2px #dcd4c2, -11px 11px 0 -3px #b8ae99, inset 0 1px 0 rgba(255,255,255,0.12)",
        }}
      >
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-20" />

        {/* Right spine hinge on back cover */}
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-7"
          style={{
            background:
              "linear-gradient(to left, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.45) 36%, rgba(255,255,255,0.08) 54%, rgba(0,0,0,0.35) 75%, transparent 100%)",
          }}
        />
        <div className="pointer-events-none absolute right-7 top-0 bottom-0 w-px bg-[#d4b075]/20" />

        {/* Foil frame */}
        <div className="pointer-events-none absolute inset-y-5 left-5 right-10 rounded-l-xl rounded-r-sm border border-[#d4b075]/25" />

        <div className="relative z-10 flex h-full flex-col justify-between px-12 py-9 sm:px-14 sm:py-10">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.26em] text-[#d4b075]/80">
            <span>{bUi.editionLabel}</span>
            <span>{bUi.endOfBook}</span>
          </div>

          <div className="my-auto flex flex-col items-center text-center">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4b075]/40 bg-[#d4b075]/10">
              <svg
                className="h-6 w-6 text-[#e5c994]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2 className="font-serif text-3xl font-bold text-white">
              {bUi.thankYou}
            </h2>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-300/80 sm:text-sm">
              {bUi.description}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  data-pageflip-ignore="true"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d4b075]/50 hover:text-[#e5c994]"
                >
                  {s.icon}
                </a>
              ))}
            </div>

            <button
              type="button"
              data-pageflip-ignore="true"
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onCloseBook();
              }}
              className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d4b075]/45 bg-[#d4b075]/15 px-5 py-2.5 text-xs font-semibold text-[#e5c994] transition-all hover:bg-[#d4b075]/25"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
                <path d="M19 12H5m6 6-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {bUi.closeBook}
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[11px] font-mono text-slate-400">
            <span>© 2026 {profile.name}</span>
            <span className="uppercase tracking-[0.2em] text-[#d4b075]/80">
              {bUi.yearEdition}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
