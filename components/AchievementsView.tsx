"use client";

import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/data/portfolio";
import {
  getStudioContent,
  type AchievementCategory,
  type AchievementRarity,
  type StudioSectionId,
} from "@/data/studio";
import LanguageToggle from "./LanguageToggle";
import ProjectPreviewVisual from "./ProjectPreviewVisual";

interface AchievementsViewProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  onBackToHub: () => void;
  onNavigateSection: (section: StudioSectionId) => void;
  initialProjectId?: string | null;
}

const RARITY_STYLES: Record<
  AchievementRarity,
  {
    border: string;
    badgeBg: string;
    badgeText: string;
    glow: string;
    dot: string;
  }
> = {
  legendary: {
    border: "border-[#d4b075]/45 hover:border-[#f3d496]/80",
    badgeBg: "bg-[#d4b075]/18 border-[#d4b075]/45",
    badgeText: "text-[#f6dfb3]",
    glow: "from-[#d4b075]/18 via-transparent to-transparent",
    dot: "bg-[#e5c994]",
  },
  epic: {
    border: "border-indigo-400/35 hover:border-indigo-300/75",
    badgeBg: "bg-indigo-500/18 border-indigo-400/45",
    badgeText: "text-indigo-200",
    glow: "from-indigo-500/16 via-transparent to-transparent",
    dot: "bg-indigo-400",
  },
  rare: {
    border: "border-sky-400/30 hover:border-sky-300/70",
    badgeBg: "bg-sky-500/15 border-sky-400/40",
    badgeText: "text-sky-200",
    glow: "from-sky-500/14 via-transparent to-transparent",
    dot: "bg-sky-400",
  },
};

export default function AchievementsView({
  locale,
  onChangeLocale,
  onBackToHub,
  onNavigateSection,
  initialProjectId = null,
}: AchievementsViewProps) {
  const studio = getStudioContent(locale);
  const data = studio.achievements;

  const [activeCategory, setActiveCategory] = useState<AchievementCategory>("all");
  const [activeLanguage, setActiveLanguage] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialProjectId);

  const selectedItem = useMemo(
    () => (selectedId ? data.items.find((i) => i.id === selectedId) ?? null : null),
    [selectedId, data.items]
  );

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId]);

  const allLanguages = useMemo(() => {
    const set = new Set<string>();
    data.items.forEach((item) => {
      item.languages.forEach((lang) => set.add(lang));
    });
    return Array.from(set);
  }, [data.items]);

  const unlockedCount = useMemo(
    () => data.items.filter((i) => i.status === "unlocked").length,
    [data.items]
  );

  const totalXp = useMemo(
    () =>
      data.items
        .filter((i) => i.status === "unlocked")
        .reduce((acc, i) => acc + i.xp, 0),
    [data.items]
  );

  const progressPct = Math.round((unlockedCount / Math.max(data.items.length, 1)) * 100);

  const categoryCounts = useMemo(() => {
    const counts: Record<AchievementCategory, number> = {
      all: data.items.length,
      website: 0,
      landing: 0,
      game: 0,
      mobile: 0,
    };
    data.items.forEach((item) => {
      counts[item.category] += 1;
    });
    return counts;
  }, [data.items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.items.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (activeLanguage !== "all" && !item.languages.includes(activeLanguage)) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.title,
        item.subtitle,
        item.description,
        item.code,
        ...item.languages,
        ...item.stack,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [data.items, activeCategory, activeLanguage, query]);

  return (
    <div
      data-testid="achievements-view"
      className="desk-stage relative min-h-dvh w-full overflow-y-auto px-4 pb-16 pt-4 text-slate-100 sm:px-8 sm:pt-6"
    >
      <div className="desk-grid pointer-events-none fixed inset-0" />

      <div className="relative z-10 mx-auto max-w-[1180px]">
        {/* Top Studio Navigation Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="back-to-hub-btn"
              onClick={onBackToHub}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-[#d4b075]/45 bg-[#12172b]/85 px-3.5 text-xs font-medium text-[#f4dfb6] backdrop-blur-md transition-all hover:border-[#f4dfb6] hover:bg-[#1a223e]"
            >
              <span aria-hidden="true">←</span>
              <span>{studio.backToHub}</span>
            </button>

            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => onNavigateSection("journey")}
                className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-indigo-400/50 hover:text-white"
              >
                02 · {studio.hub.objects.journey.title}
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection("book")}
                className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-[#d4b075]/50 hover:text-white"
              >
                03 · {studio.hub.objects.book.title}
              </button>
            </div>
          </div>

          <LanguageToggle
            locale={locale}
            onChange={onChangeLocale}
            variant="studio"
          />
        </header>

        {/* Hero & RPG Progress Summary */}
        <section className="mt-7 grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#e5c994]">
              {data.eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {data.title}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {data.subtitle}
            </p>
          </div>

          {/* Achievement Progress HUD Card */}
          <div className="rounded-2xl border border-[#d4b075]/30 bg-[#0d1224]/85 p-4 shadow-[0_14px_38px_rgba(0,0,0,0.4)] backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  {data.unlockedLabel}
                </p>
                <p className="mt-0.5 font-serif text-2xl font-bold text-white">
                  {unlockedCount}
                  <span className="text-base font-normal text-slate-400">
                    {" "}
                    / {data.items.length}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  {data.totalXpLabel}
                </p>
                <p className="mt-0.5 font-mono text-xl font-bold text-[#f4d89b]">
                  {totalXp.toLocaleString()} XP
                </p>
              </div>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#d4b075] via-[#f4d89b] to-[#818cf8] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
              <span>{progressPct}% COMPLETE</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-[#f6dfb3]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e5c994]" />
                  {data.rarityLabels.legendary}
                </span>
                <span className="inline-flex items-center gap-1 text-indigo-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  {data.rarityLabels.epic}
                </span>
                <span className="inline-flex items-center gap-1 text-sky-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  {data.rarityLabels.rare}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter Tabs + Search */}
        <section className="mt-7 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0b1020]/75 p-3.5 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Achievement categories"
              className="flex flex-wrap items-center gap-1.5"
            >
              {data.categories.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`achievement-cat-${cat.id}`}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                      active
                        ? "border-[#e5c994]/70 bg-[#d4b075]/20 text-[#f8e4bc] shadow-[0_0_18px_rgba(212,176,117,0.2)]"
                        : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                        active
                          ? "bg-[#e5c994]/25 text-[#f8e4bc]"
                          : "bg-white/10 text-slate-400"
                      }`}
                    >
                      {categoryCounts[cat.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={data.searchPlaceholder}
                className="h-9 w-full rounded-xl border border-white/12 bg-[#070a14]/85 px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#d4b075]/60 focus:outline-none"
              />
            </div>
          </div>

          {/* Language Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-3">
            <button
              type="button"
              onClick={() => setActiveLanguage("all")}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
                activeLanguage === "all"
                  ? "border-indigo-400/60 bg-indigo-500/20 text-indigo-200"
                  : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-slate-200"
              }`}
            >
              {data.allLanguagesLabel}
            </button>
            {allLanguages.map((lang) => {
              const active = activeLanguage === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setActiveLanguage(active ? "all" : lang)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
                    active
                      ? "border-indigo-400/65 bg-indigo-500/22 text-indigo-100"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </section>

        {/* Achievements Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#0d1222]/70 p-10 text-center">
            <p className="font-serif text-lg font-semibold text-white">
              {data.emptyTitle}
            </p>
            <p className="mt-1 text-sm text-slate-400">{data.emptyHint}</p>
          </div>
        ) : (
          <section className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredItems.map((item) => {
              const rStyle = RARITY_STYLES[item.rarity];
              const isUnlocked = item.status === "unlocked";
              const categoryLabel =
                data.categories.find((c) => c.id === item.category)?.label ??
                item.category;

              return (
                <article
                  key={item.id}
                  data-testid={`achievement-card-${item.id}`}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#0c1121]/85 p-5 shadow-[0_16px_40px_rgba(0,0,0,0.38)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 ${rStyle.border}`}
                >
                  {/* Subtle top rarity glow */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${rStyle.glow}`}
                  />

                  <div className="relative z-10">
                    {/* Top Row: Code + Rarity + XP */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-slate-400">
                          {item.code}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${rStyle.badgeBg} ${rStyle.badgeText}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${rStyle.dot}`} />
                          {data.rarityLabels[item.rarity]}
                        </span>
                      </div>

                      <span className="rounded-lg border border-[#d4b075]/30 bg-[#d4b075]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#f3d9a4]">
                        +{item.xp} XP
                      </span>
                    </div>

                    {/* Visual Project Preview Banner */}
                    <div className="mt-3.5">
                      <ProjectPreviewVisual item={item} variant="card" />
                    </div>

                    {/* Title & Subtitle */}
                    <div className="mt-3.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-white/8 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                          {categoryLabel}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] ${
                            isUnlocked
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {isUnlocked ? `★ ${data.statusUnlocked}` : `◷ ${data.statusInProgress}`}
                        </span>
                      </div>

                      <h2 className="mt-2.5 font-serif text-xl font-bold leading-snug text-white">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 text-xs font-medium text-[#e5c994]/90">
                        {item.subtitle}
                      </p>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-300/90">
                        {item.description}
                      </p>
                    </div>

                    {/* Languages & Stack Badges */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.languages.map((lang) => (
                        <span
                          key={lang}
                          className="rounded-md border border-indigo-400/30 bg-indigo-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-indigo-200"
                        >
                          {lang}
                        </span>
                      ))}
                      {item.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="relative z-10 mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                    <span className="font-mono text-[10px] text-slate-400">
                      {item.year}
                    </span>

                    <div className="flex items-center gap-2">
                      {item.demo && (
                        <a
                          href={item.demo}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-[#d4b075]/45 bg-[#d4b075]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#f5dfb2] transition hover:bg-[#d4b075]/28"
                        >
                          {data.liveDemo} ↗
                        </a>
                      )}
                      {item.git && (
                        <a
                          href={item.git}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-white/35 hover:text-white"
                        >
                          GitHub
                        </a>
                      )}
                      <button
                        type="button"
                        data-testid={`achievement-detail-btn-${item.id}`}
                        onClick={() => setSelectedId(item.id)}
                        className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:border-[#e5c994]/60 hover:bg-white/12"
                      >
                        {data.viewDetails}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>

      {/* Engineering Case Study Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          data-testid="achievement-case-study-modal"
          onClick={() => setSelectedId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#d4b075]/45 bg-gradient-to-b from-[#10162b] to-[#0a0e1c] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.78)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#e5c994]">
                  {selectedItem.code} · {data.rarityLabels[selectedItem.rarity]} · +
                  {selectedItem.xp} XP
                  {selectedItem.caseStudy ? ` · ${selectedItem.caseStudy.role}` : ""}
                </p>
                <h2 className="mt-1.5 font-serif text-2xl font-bold text-white sm:text-3xl">
                  {selectedItem.title}
                </h2>
                <p className="mt-0.5 text-sm text-indigo-200">
                  {selectedItem.subtitle} · {selectedItem.year}
                </p>
              </div>
              <button
                type="button"
                data-testid="case-study-close-btn"
                onClick={() => setSelectedId(null)}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                {data.closeDetails}
              </button>
            </div>

            <div className="mt-4">
              <ProjectPreviewVisual item={selectedItem} variant="modal" />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {selectedItem.description}
            </p>

            {/* Engineering Case Study: Impact KPIs + Problem -> Solution + Architecture */}
            {selectedItem.caseStudy && (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {selectedItem.caseStudy.impact.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-2xl border border-[#d4b075]/25 bg-[#d4b075]/[0.07] px-3.5 py-2.5"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#e5c994]/80">
                        {metric.label}
                      </p>
                      <p className="mt-0.5 font-serif text-base font-bold text-white">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rose-300/90">
                      {locale === "vi" ? "01 · Bài toán & Thách thức" : "01 · Challenge"}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {selectedItem.caseStudy.problem}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-300/90">
                      {locale === "vi" ? "02 · Giải pháp Kỹ thuật" : "02 · Engineering Solution"}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {selectedItem.caseStudy.solution}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-indigo-400/20 bg-indigo-500/[0.06] p-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-indigo-200">
                    {locale === "vi"
                      ? "03 · Kiến trúc Hệ thống & Quyết định Kỹ thuật"
                      : "03 · System Architecture & Technical Decisions"}
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
                    {selectedItem.caseStudy.architecture.map((arch) => (
                      <li key={arch} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-300" />
                        <span>{arch}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="mt-5">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#e5c994]">
                {data.highlightsTitle}
              </h3>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-200">
                {selectedItem.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5c994]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                {data.stackTitle}
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedItem.languages.map((lang) => (
                  <span
                    key={lang}
                    className="rounded-md border border-indigo-400/35 bg-indigo-500/18 px-2.5 py-1 font-mono text-xs text-indigo-200"
                  >
                    {lang}
                  </span>
                ))}
                {selectedItem.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/12 bg-white/[0.05] px-2.5 py-1 font-mono text-xs text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {(selectedItem.demo || selectedItem.git) && (
              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
                {selectedItem.demo && (
                  <a
                    href={selectedItem.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-[#d4b075]/60 bg-[#d4b075]/20 px-4 py-2 text-xs font-semibold text-[#f8e4bc] transition hover:bg-[#d4b075]/30"
                  >
                    {data.liveDemo} ↗
                  </a>
                )}
                {selectedItem.git && (
                  <a
                    href={selectedItem.git}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/12"
                  >
                    {data.sourceCode} ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
