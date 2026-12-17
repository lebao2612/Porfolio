"use client";

import Image from "next/image";
import BookPageShell from "@/components/BookPageShell";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface AboutPageProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  side?: "left" | "right";
  locale?: Locale;
}

export default function AboutPage({
  id,
  pageNumber,
  totalPages,
  side = "right",
  locale = "en",
}: AboutPageProps) {
  const { profile, ui } = getPortfolioContent(locale);

  return (
    <BookPageShell
      id={id}
      pageNumber={pageNumber}
      totalPages={totalPages}
      side={side}
      locale={locale}
      chapter={ui.about.chapter}
    >
      <div className="space-y-3">
        {/* Author Portrait + Quick Info Card */}
        <div className="flex items-center gap-3.5 rounded-xl border border-[#18181b]/10 bg-white/75 p-2.5 shadow-xs">
          <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-[#b48a4e]/35 bg-[#e7decb]">
            <Image
              src={profile.avatar}
              alt={`Portrait of ${profile.name}`}
              fill
              sizes="64px"
              className="object-cover"
              priority
            />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-base font-bold text-[#18181b]">
              {profile.name}
            </p>
            <p className="text-[11.5px] font-medium text-[#3730a3]">
              {profile.title} · {profile.location}
            </p>
            <p className="mt-0.5 text-[11px] text-[#52525b]">
              {profile.education.university}
            </p>
            <span className="mt-1 inline-block rounded-full border border-emerald-700/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9.5px] font-medium text-emerald-800">
              {ui.about.openBadge}
            </span>
          </div>
        </div>

        {/* Editorial Bio */}
        <div className="space-y-2 text-[12px] leading-[1.56] text-[#27272a]">
          {profile.aboutParagraphs.map((para, idx) => (
            <p key={idx} className={idx === 0 ? "editorial-dropcap" : ""}>
              {para}
            </p>
          ))}
        </div>

        {/* What I Bring */}
        <div className="rounded-xl border border-[#18181b]/10 bg-white/65 p-3">
          <h3 className="font-serif text-sm font-bold text-[#18181b]">
            {ui.about.whatIBring}
          </h3>
          <ul className="mt-1.5 space-y-1 text-[11.5px] leading-snug text-[#27272a]">
            {profile.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <svg
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3730a3]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BookPageShell>
  );
}
