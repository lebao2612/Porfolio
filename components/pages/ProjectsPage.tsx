"use client";

import BookPageShell from "@/components/BookPageShell";
import {
  getPortfolioContent,
  type Locale,
  type ProjectItem,
} from "@/data/portfolio";

interface ProjectsPageProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  side: "left" | "right";
  mode: "case-1" | "case-2" | "case-3" | "case-4" | "archive";
  locale?: Locale;
}

function ProjectLinks({
  project,
  liveLabel,
}: {
  project: ProjectItem;
  liveLabel: string;
}) {
  if (!project.git && !project.demo) return null;
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {project.git && (
        <a
          href={project.git}
          target="_blank"
          rel="noreferrer"
          data-pageflip-ignore="true"
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#18181b]/15 bg-[#18181b] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#27272a]"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M9 19c-4 1.5-4-2-5-2" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d="M15 22v-3.5a3 3 0 0 0-.8-2.2c2.6-.3 5.4-1.2 5.4-6A4.6 4.6 0 0 0 18.4 7a4.3 4.3 0 0 0-.1-3s-1-.3-3.3 1.2a11.5 11.5 0 0 0-6 0C6.7 3.7 5.7 4 5.7 4a4.3 4.3 0 0 0-.1 3 4.6 4.6 0 0 0-1.2 3.3c0 4.8 2.8 5.7 5.4 6a3 3 0 0 0-.8 2.2V22"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          GitHub
        </a>
      )}
      {project.demo && (
        <a
          href={project.demo}
          target="_blank"
          rel="noreferrer"
          data-pageflip-ignore="true"
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#3730a3] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#312e81]"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M14 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 14 20 4" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {liveLabel}
        </a>
      )}
    </div>
  );
}

export default function ProjectsPage({
  id,
  pageNumber,
  totalPages,
  side,
  mode,
  locale = "en",
}: ProjectsPageProps) {
  const { projects, profile, ui } = getPortfolioContent(locale);
  const pUi = ui.projects;

  if (mode === "archive") {
    return (
      <BookPageShell
        id={id}
        pageNumber={pageNumber}
        totalPages={totalPages}
        side={side}
        locale={locale}
        chapter={pUi.archiveChapter}
      >
        <div className="flex h-full flex-col justify-between space-y-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a6532]">
              {pUi.archiveEyebrow}
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#18181b]">
              {pUi.archiveTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#52525b]">
              {pUi.archiveSubtitle}
            </p>
          </div>

          <div className="space-y-2">
            {projects.map((p) => (
              <div
                key={p.index}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#18181b]/10 bg-white/75 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold text-[#3730a3]">
                    {pUi.caseStudyPrefix} {p.index}
                  </p>
                  <p className="truncate font-serif text-sm font-bold text-[#18181b]">
                    {p.title}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {p.git && (
                    <a
                      href={p.git}
                      target="_blank"
                      rel="noreferrer"
                      data-pageflip-ignore="true"
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="cursor-pointer rounded-md border border-[#18181b]/15 bg-[#18181b] px-2.5 py-1 font-mono text-[10px] font-medium text-white hover:bg-[#27272a]"
                    >
                      {pUi.repoShort}
                    </a>
                  )}
                  {p.demo && (
                    <a
                      href={p.demo}
                      target="_blank"
                      rel="noreferrer"
                      data-pageflip-ignore="true"
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="cursor-pointer rounded-md bg-[#3730a3] px-2.5 py-1 font-mono text-[10px] font-medium text-white hover:bg-[#312e81]"
                    >
                      {pUi.liveShort}
                    </a>
                  )}
                  {!p.git && !p.demo && (
                    <span className="rounded-md border border-[#18181b]/10 bg-[#faf6ed] px-2 py-1 font-mono text-[10px] text-[#71717a]">
                      {pUi.teamRepo}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            data-pageflip-ignore="true"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="flex cursor-pointer items-center justify-between rounded-xl border border-[#3730a3]/25 bg-[#3730a3]/[0.07] px-4 py-3 text-xs font-semibold text-[#3730a3] transition-colors hover:bg-[#3730a3]/12"
          >
            <span>{pUi.viewGithubProfile}</span>
            <span className="font-mono">github.com/lebao2612 →</span>
          </a>
        </div>
      </BookPageShell>
    );
  }

  const indexMap = {
    "case-1": 0,
    "case-2": 1,
    "case-3": 2,
    "case-4": 3,
  } as const;
  const project = projects[indexMap[mode]];
  const runningChapter =
    locale === "vi"
      ? `Chương 03 · ${pUi.caseStudyPrefix} ${project.index}`
      : `Chapter 03 · ${pUi.caseStudyPrefix} ${project.index}`;

  return (
    <BookPageShell
      id={id}
      pageNumber={pageNumber}
      totalPages={totalPages}
      side={side}
      locale={locale}
      chapter={runningChapter}
    >
      <div className="flex h-full flex-col">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8a6532]">
            {pUi.caseStudyPrefix} {project.index}
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-bold leading-snug text-[#18181b] sm:text-[26px]">
            {project.title}
          </h2>
          <p className="mt-2.5 text-[13px] leading-relaxed text-[#52525b]">
            {project.description}
          </p>
        </div>

        <div className="my-4 h-px w-full bg-[#18181b]/10" />

        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full border border-[#18181b]/12 bg-white/85 px-3 py-1 font-mono text-[11px] font-medium text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              {tag}
            </span>
          ))}
        </div>

        <ul className="mt-5 space-y-3 text-[12.5px] leading-[1.68] text-[#27272a]">
          {project.bullets.map((b) => (
            <li key={b} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3730a3]" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-4">
          <ProjectLinks project={project} liveLabel={pUi.liveDemo} />
        </div>
      </div>
    </BookPageShell>
  );
}
