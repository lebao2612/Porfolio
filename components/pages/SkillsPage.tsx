"use client";

import BookPageShell from "@/components/BookPageShell";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface SkillsPageProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  side: "left" | "right";
  locale?: Locale;
}

export default function SkillsPage({
  id,
  pageNumber,
  totalPages,
  side,
  locale = "en",
}: SkillsPageProps) {
  const { skillGroups, certificates, ui } = getPortfolioContent(locale);

  return (
    <BookPageShell
      id={id}
      pageNumber={pageNumber}
      totalPages={totalPages}
      side={side}
      locale={locale}
      chapter={ui.skills.chapter}
    >
      <div className="space-y-2.5">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a6532]">
            {ui.skills.eyebrow}
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-[#18181b] sm:text-2xl">
            {ui.skills.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-[#18181b]/10 bg-white/75 p-2.5"
            >
              <div className="mb-1">
                <h3 className="font-serif text-[13px] font-bold leading-tight text-[#18181b]">
                  {group.title}
                </h3>
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#71717a]">
                  {group.subtitle}
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-[#18181b]/12 bg-[#faf6ed] px-2 py-0.5 text-[10px] font-medium text-[#27272a]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Certificates */}
        <div className="rounded-xl border border-[#b48a4e]/35 bg-[#f4ecdc]/75 p-2.5">
          <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a6532]">
            {ui.skills.certificatesLabel}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {certificates.map((cert) => (
              <div
                key={cert.title}
                className="rounded-lg border border-[#18181b]/10 bg-white/80 p-2"
              >
                <p className="text-[11.5px] font-bold text-[#18181b]">{cert.title}</p>
                <p className="mt-0.5 font-mono text-[9.5px] text-[#71717a]">
                  {cert.date} · {cert.issuer}
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#3730a3]">
                  {cert.score}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BookPageShell>
  );
}
