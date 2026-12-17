"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildSearchEntries,
  getPortfolioContent,
  QUICK_SEARCH_TAGS,
  type Locale,
  type SearchEntry,
} from "@/data/portfolio";

interface CommandPaletteProps {
  open: boolean;
  locale: Locale;
  readerMode: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onSelectSheet: (sheet: number) => void;
  onToggleReader: () => void;
  onToggleLocale: () => void;
  onToggleSound: () => void;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function CategoryIcon({ category }: { category: SearchEntry["category"] }) {
  const cls = "h-4 w-4 shrink-0";
  switch (category) {
    case "project":
      return (
        <svg className={`${cls} text-indigo-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true">
          <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "skill":
      return (
        <svg className={`${cls} text-emerald-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 2 2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "certificate":
      return (
        <svg className={`${cls} text-amber-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="8" r="5" />
          <path d="M8.5 12.5 7 21l5-2.5L17 21l-1.5-8.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "experience":
      return (
        <svg className={`${cls} text-sky-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "action":
      return (
        <svg className={`${cls} text-[#e5c994]`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true">
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg className={`${cls} text-[#d4b075]`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export default function CommandPalette({
  open,
  locale,
  readerMode,
  soundEnabled,
  onClose,
  onSelectSheet,
  onToggleReader,
  onToggleLocale,
  onToggleSound,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const content = getPortfolioContent(locale);
  const p = content.ui.palette;

  const entries = useMemo(
    () => buildSearchEntries(locale, { readerMode, soundEnabled }),
    [locale, readerMode, soundEnabled]
  );

  const filtered = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return entries.map((entry) => ({ entry, matchedTag: undefined as string | undefined, score: 1 }));
    }

    const qNorm = normalizeText(trimmed);
    const tokens = qNorm.split(/\s+/).filter(Boolean);

    const scored: { entry: SearchEntry; matchedTag?: string; score: number }[] = [];

    for (const entry of entries) {
      const titleNorm = normalizeText(entry.title);
      const subNorm = normalizeText(entry.subtitle);
      const kwNorms = entry.keywords.map((kw) => ({ raw: kw, norm: normalizeText(kw) }));

      let allTokensMatch = true;
      let score = 0;
      let matchedTag: string | undefined;

      for (const token of tokens) {
        const exactKw = kwNorms.find((k) => k.norm === token);
        const prefixKw = kwNorms.find((k) => k.norm.startsWith(token));
        const subKw = kwNorms.find((k) => k.norm.includes(token));

        if (titleNorm === token || titleNorm.startsWith(token)) {
          score += 120;
        } else if (exactKw) {
          score += 110;
          matchedTag = matchedTag ?? exactKw.raw;
        } else if (titleNorm.includes(token)) {
          score += 90;
        } else if (prefixKw) {
          score += 80;
          matchedTag = matchedTag ?? prefixKw.raw;
        } else if (subKw) {
          score += 60;
          matchedTag = matchedTag ?? subKw.raw;
        } else if (subNorm.includes(token)) {
          score += 45;
        } else {
          allTokensMatch = false;
          break;
        }
      }

      if (allTokensMatch && score > 0) {
        // Boost direct project & skill hits when searching tech keywords
        if (entry.category === "project") score += 12;
        if (entry.category === "skill" || entry.category === "certificate") score += 8;
        scored.push({ entry, matchedTag, score });
      }
    }

    return scored.sort((a, b) => b.score - a.score);
  }, [entries, query]);

  const safeActiveIndex = filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-palette-index="${safeActiveIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [safeActiveIndex, open]);

  const executeEntry = async (entry: SearchEntry) => {
    if (entry.bookSheet !== undefined) {
      onSelectSheet(entry.bookSheet);
      onClose();
      return;
    }
    if (entry.actionId === "toggle-reader") {
      onToggleReader();
      onClose();
      return;
    }
    if (entry.actionId === "toggle-lang") {
      onToggleLocale();
      onClose();
      return;
    }
    if (entry.actionId === "toggle-sound") {
      onToggleSound();
      onClose();
      return;
    }
    if (entry.actionId === "copy-email") {
      try {
        await navigator.clipboard.writeText(content.profile.email);
        setCopiedNotice(true);
        setTimeout(() => {
          setCopiedNotice(false);
          onClose();
        }, 700);
      } catch {
        onClose();
      }
    }
  };

  const handleClose = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={p.title}
      data-testid="command-palette"
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[10vh] backdrop-blur-sm sm:pt-[13vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#d4b075]/35 bg-[#0d1222]/95 text-slate-100 shadow-[0_30px_90px_rgba(0,0,0,0.8)] backdrop-blur-xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            handleClose();
            return;
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (filtered.length > 0) {
              setActiveIndex((prev) => (prev + 1) % filtered.length);
            }
            return;
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            if (filtered.length > 0) {
              setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
            }
            return;
          }
          if (e.key === "Enter" && filtered[safeActiveIndex]) {
            e.preventDefault();
            executeEntry(filtered[safeActiveIndex].entry);
          }
        }}
      >
        {/* Top Search Input */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <svg
            className="h-5 w-5 shrink-0 text-[#d4b075]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={p.placeholder}
            aria-label={p.title}
            className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="cursor-pointer rounded-md px-1.5 py-0.5 font-mono text-xs text-slate-400 hover:bg-white/10 hover:text-white"
            >
              ×
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:bg-white/10"
          >
            ESC
          </button>
        </div>

        {/* Popular Developer Tag Chips */}
        {!query.trim() && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-white/8 bg-white/[0.02] px-4 py-2.5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              {p.quickTagsLabel}:
            </span>
            {QUICK_SEARCH_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setQuery(tag);
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
                className="cursor-pointer rounded-md border border-[#d4b075]/25 bg-[#d4b075]/10 px-2 py-0.5 font-mono text-[11px] text-[#f3dfb6] transition-colors hover:border-[#d4b075]/55 hover:bg-[#d4b075]/20"
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Results List */}
        <div ref={listRef} className="max-h-[340px] overflow-y-auto p-2" role="listbox">
          {copiedNotice ? (
            <div className="py-8 text-center font-mono text-sm text-emerald-300">
              ✓ {content.ui.contact.copied} ({content.profile.email})
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="font-serif text-base font-semibold text-slate-200">
                {p.emptyTitle}
              </p>
              <p className="mt-1 text-xs text-slate-400">{p.emptyHint}</p>
            </div>
          ) : (
            filtered.map(({ entry, matchedTag }, idx) => {
              const active = idx === safeActiveIndex;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  data-palette-index={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeEntry(entry)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    active
                      ? "bg-[#d4b075]/18 text-white ring-1 ring-[#d4b075]/45"
                      : "text-slate-200 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                      <CategoryIcon category={entry.category} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-white">
                          {entry.title}
                        </span>
                        <span className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-slate-300">
                          {p.categories[entry.category]}
                        </span>
                        {matchedTag && (
                          <span className="rounded border border-[#d4b075]/35 bg-[#d4b075]/15 px-1.5 py-0.5 font-mono text-[9.5px] text-[#f3dfb6]">
                            {p.matchedPrefix} {matchedTag}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {entry.subtitle}
                      </p>
                    </div>
                  </div>

                  {entry.displayPage && (
                    <span className="shrink-0 rounded-lg border border-[#d4b075]/30 bg-[#13192e] px-2 py-1 font-mono text-[11px] font-semibold text-[#e5c994]">
                      {entry.displayPage}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer Keyboard Hints */}
        <div className="flex items-center justify-between border-t border-white/10 bg-black/25 px-4 py-2 font-mono text-[10.5px] text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9.5px]">↑↓</kbd>
              {p.navigateHint}
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9.5px]">↵</kbd>
              {p.selectHint}
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9.5px]">Esc</kbd>
              {p.closeHint}
            </span>
          </div>
          <span className="text-[#d4b075]/80">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
