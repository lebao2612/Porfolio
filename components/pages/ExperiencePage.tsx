"use client";

import BookPageShell from "@/components/BookPageShell";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface ExperiencePageProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  side: "left" | "right";
  locale?: Locale;
}

export default function ExperiencePage({
  id,
  pageNumber,
  totalPages,
  side,
  locale = "en",
}: ExperiencePageProps) {
  const { experiences, ui } = getPortfolioContent(locale);

  return (
    <BookPageShell
      id={id}
      pageNumber={pageNumber}
      totalPages={totalPages}
      side={side}
      locale={locale}
      chapter={ui.experience.chapter}
    >
      <div className="space-y-2.5">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a6532]">
            {ui.experience.eyebrow}
          </p>
          <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#18181b]">
            {ui.experience.title}
          </h2>
        </div>

        <div className="relative space-y-3 pl-4 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-[#3730a3]/25">
          {experiences.map((exp) => (
            <article
              key={`${exp.role}-${exp.company}`}
              className="relative rounded-xl border border-[#18181b]/10 bg-white/80 p-3.5 shadow-xs"
            >
              <span className="absolute -left-[15px] top-4 h-2.5 w-2.5 rounded-full border-2 border-[#faf6ed] bg-[#3730a3]" />

              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-base font-bold leading-snug text-[#18181b]">
                    {exp.role}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] font-medium text-[#3730a3]">
                    {exp.company}
                    {exp.period ? ` · ${exp.period}` : ""}
                  </p>
                </div>
                {exp.type && (
                  <span className="shrink-0 rounded-full border border-[#18181b]/10 bg-[#faf6ed] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#52525b]">
                    {exp.type}
                  </span>
                )}
              </div>

              {exp.tags && exp.tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {exp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#18181b]/12 bg-[#faf6ed] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#18181b]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {exp.details.length > 0 && (
                <ul className="mt-2.5 space-y-1.5 text-[12px] leading-relaxed text-[#27272a]">
                  {exp.details.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8a6532]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </div>
    </BookPageShell>
  );
}
