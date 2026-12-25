"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/data/portfolio";
import {
  getStudioContent,
  type JournalNote,
  type MilestoneType,
  type NoteTopic,
  type StudioSectionId,
} from "@/data/studio";
import LanguageToggle from "./LanguageToggle";

interface JourneyViewProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  onBackToHub: () => void;
  onNavigateSection: (section: StudioSectionId) => void;
}

const MILESTONE_ACCENT: Record<MilestoneType, { badge: string; dot: string }> = {
  career: {
    badge: "border-[#d4b075]/45 bg-[#d4b075]/15 text-[#f6dfb3]",
    dot: "bg-[#e5c994] shadow-[0_0_14px_rgba(229,201,148,0.8)]",
  },
  project: {
    badge: "border-indigo-400/45 bg-indigo-500/18 text-indigo-200",
    dot: "bg-indigo-400 shadow-[0_0_14px_rgba(129,140,248,0.8)]",
  },
  education: {
    badge: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
    dot: "bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.75)]",
  },
  certificate: {
    badge: "border-sky-400/40 bg-sky-500/15 text-sky-200",
    dot: "bg-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.75)]",
  },
};

export default function JourneyView({
  locale,
  onChangeLocale,
  onBackToHub,
  onNavigateSection,
}: JourneyViewProps) {
  const studio = getStudioContent(locale);
  const data = studio.journey;

  const [activeTab, setActiveTab] = useState<"timeline" | "notes">("timeline");
  const [milestoneFilter, setMilestoneFilter] = useState<"all" | MilestoneType>("all");
  const [topicFilter, setTopicFilter] = useState<NoteTopic>("all");
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  const visibleMilestones = useMemo(() => {
    if (milestoneFilter === "all") return data.milestones;
    return data.milestones.filter((m) => m.type === milestoneFilter);
  }, [data.milestones, milestoneFilter]);

  const visibleNotes = useMemo(() => {
    if (topicFilter === "all") return data.notes;
    return data.notes.filter((n) => n.topic === topicFilter);
  }, [data.notes, topicFilter]);

  const openNote: JournalNote | null = useMemo(
    () => data.notes.find((n) => n.id === openNoteId) ?? null,
    [data.notes, openNoteId]
  );

  return (
    <div
      data-testid="journey-view"
      className="desk-stage relative min-h-dvh w-full overflow-y-auto px-4 pb-16 pt-4 text-slate-100 sm:px-8 sm:pt-6"
    >
      <div className="desk-grid pointer-events-none fixed inset-0" />

      <div className="relative z-10 mx-auto max-w-[1120px]">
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
                onClick={() => onNavigateSection("achievements")}
                className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-[#d4b075]/50 hover:text-white"
              >
                01 · {studio.hub.objects.achievements.title}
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

        {/* Hero & Mode Tabs */}
        <section className="mt-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-indigo-300">
              {data.eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {data.title}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {data.subtitle}
            </p>
          </div>

          {/* Segmented Mode Switcher: Timeline vs Journal Notes */}
          <div className="inline-flex self-start rounded-2xl border border-white/12 bg-[#0c1122]/85 p-1.5 backdrop-blur-md">
            <button
              type="button"
              data-testid="journey-tab-timeline"
              onClick={() => {
                setActiveTab("timeline");
                setOpenNoteId(null);
              }}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                activeTab === "timeline"
                  ? "bg-[#d4b075]/22 text-[#f7e5be] shadow-[0_0_16px_rgba(212,176,117,0.2)]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              ✦ {data.tabs.timeline}
            </button>
            <button
              type="button"
              data-testid="journey-tab-notes"
              onClick={() => setActiveTab("notes")}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                activeTab === "notes"
                  ? "bg-indigo-500/25 text-indigo-100 shadow-[0_0_16px_rgba(129,140,248,0.22)]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              ✎ {data.tabs.notes}
            </button>
          </div>
        </section>

        {/* TAB 1: TIMELINE */}
        {activeTab === "timeline" && (
          <section className="mt-7">
            <div className="flex flex-wrap items-center gap-2">
              {data.milestoneFilters.map((f) => {
                const active = milestoneFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMilestoneFilter(f.id)}
                    className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "border-[#e5c994]/65 bg-[#d4b075]/18 text-[#f7e5be]"
                        : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="relative mt-7 pl-6 sm:pl-9">
              {/* Vertical golden compass line */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-2 top-2 w-px bg-gradient-to-b from-[#e5c994] via-indigo-400/55 to-transparent sm:left-3"
              />

              <div className="space-y-6">
                {visibleMilestones.map((ms) => {
                  const accent = MILESTONE_ACCENT[ms.type];
                  const filterLabel =
                    data.milestoneFilters.find((f) => f.id === ms.type)?.label ??
                    ms.type;

                  return (
                    <article
                      key={ms.id}
                      className="relative rounded-2xl border border-white/10 bg-[#0d1223]/82 p-5 shadow-[0_14px_34px_rgba(0,0,0,0.36)] backdrop-blur-xl transition-all hover:border-[#d4b075]/45"
                    >
                      {/* Compass node dot */}
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[22px] top-6 h-3 w-3 rounded-full ring-4 ring-[#080c18] sm:-left-[30px] ${accent.dot}`}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#e5c994]">
                          {ms.period}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${accent.badge}`}
                        >
                          {filterLabel}
                        </span>
                      </div>

                      <h2 className="mt-2 font-serif text-xl font-bold text-white">
                        {ms.title}
                      </h2>
                      <p className="mt-0.5 text-xs font-medium text-indigo-200/90">
                        {ms.organization}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {ms.summary}
                      </p>

                      <ul className="mt-3.5 space-y-1.5 text-xs leading-relaxed text-slate-300/95 sm:text-sm">
                        {ms.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d4b075]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {ms.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: JOURNAL & KNOWLEDGE NOTES */}
        {activeTab === "notes" && (
          <section className="mt-7">
            {openNote ? (
              /* Expanded distraction-free Note Reader */
              <article
                data-testid="journey-note-reader"
                className="rounded-2xl border border-[#d4b075]/35 bg-[#0d1223]/90 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8"
              >
                <button
                  type="button"
                  onClick={() => setOpenNoteId(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#d4b075]/50 hover:text-white"
                >
                  ← {data.backToNotes}
                </button>

                <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400">
                  <span className="text-[#e5c994]">{openNote.date}</span>
                  <span>·</span>
                  <span>{openNote.readTime}</span>
                </div>

                <h2 className="mt-2 font-serif text-2xl font-bold leading-snug text-white sm:text-3xl">
                  {openNote.title}
                </h2>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {openNote.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 font-mono text-[11px] text-indigo-200"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-6 space-y-6 border-t border-white/10 pt-6">
                  {openNote.sections.map((sec) => (
                    <div key={sec.heading}>
                      <h3 className="font-serif text-lg font-semibold text-[#f4dfb6]">
                        {sec.heading}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-200/95 sm:text-base">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-7 rounded-xl border border-[#d4b075]/40 bg-[#d4b075]/10 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e5c994]">
                    {data.keyTakeaway}
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#f8e7c2]">
                    {openNote.takeaway}
                  </p>
                </div>
              </article>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  {data.noteTopicFilters.map((topic) => {
                    const active = topicFilter === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setTopicFilter(topic.id)}
                        className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-indigo-400/65 bg-indigo-500/22 text-indigo-100"
                            : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white"
                        }`}
                      >
                        {topic.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {visibleNotes.map((note) => (
                    <article
                      key={note.id}
                      data-testid={`journey-note-card-${note.id}`}
                      onClick={() => setOpenNoteId(note.id)}
                      className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/12 bg-[#0d1223]/82 p-5 shadow-[0_14px_34px_rgba(0,0,0,0.36)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/55"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
                          <span className="text-[#e5c994]">{note.date}</span>
                          <span>{note.readTime}</span>
                        </div>

                        <h2 className="mt-2.5 font-serif text-xl font-bold leading-snug text-white transition-colors group-hover:text-[#f6dfb3]">
                          {note.title}
                        </h2>

                        <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                          {note.excerpt}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {note.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <span className="shrink-0 font-mono text-[11px] font-semibold text-indigo-300 transition-transform group-hover:translate-x-0.5">
                          {data.readNote} →
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
