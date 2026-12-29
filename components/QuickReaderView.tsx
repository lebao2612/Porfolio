"use client";

import { useState } from "react";
import Image from "next/image";
import { getPortfolioContent, type Locale } from "@/data/portfolio";
import LanguageToggle from "./LanguageToggle";

interface QuickReaderViewProps {
  locale?: Locale;
  onChangeLocale?: (next: Locale) => void;
  onOpenSearch?: () => void;
  onBackToBook: () => void;
}

function ReaderHeading({
  eyebrow,
  title,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  align?: "left" | "center";
}) {
  const centerClass = align === "center" ? "mx-auto text-center" : "";
  return (
    <div className={`mb-8 max-w-2xl ${centerClass}`}>
      <p className="reader-eyebrow mb-2 font-mono text-xs uppercase tracking-[0.28em]">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {title}
      </h2>
      <div
        className={`mt-3 h-0.5 w-12 rounded-full bg-indigo-400 ${
          align === "center" ? "mx-auto" : ""
        }`}
      />
    </div>
  );
}

function ReaderPill({
  children,
  size = "sm",
}: {
  children: React.ReactNode;
  size?: "xs" | "sm";
}) {
  const sizeClass =
    size === "xs"
      ? "px-2.5 py-1 text-xs font-mono"
      : "px-3 py-1 text-xs font-medium";
  return (
    <span
      className={`inline-flex items-center rounded-full border border-white/10 bg-white/6 text-white/90 ${sizeClass}`}
    >
      {children}
    </span>
  );
}

export default function QuickReaderView({
  locale = "en",
  onChangeLocale,
  onOpenSearch,
  onBackToBook,
}: QuickReaderViewProps) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const { profile, experiences, projects, skillGroups, certificates, ui } =
    getPortfolioContent(locale);
  const r = ui.reader;

  const navItems = [
    { label: r.nav.about, href: "#reader-about" },
    { label: r.nav.experience, href: "#reader-experience" },
    { label: r.nav.projects, href: "#reader-projects" },
    { label: r.nav.skills, href: "#reader-skills" },
    { label: r.nav.contact, href: "#reader-contact" },
  ];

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
    ...(profile.linkedin
      ? [
          {
            label: "LinkedIn",
            href: profile.linkedin,
            icon: (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            ),
          },
        ]
      : []),
    ...(profile.facebook
      ? [
          {
            label: "Facebook",
            href: profile.facebook,
            icon: (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
          },
        ]
      : []),
    ...(profile.zaloHref
      ? [
          {
            label: "Zalo",
            href: profile.zaloHref,
            icon: (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.3-4.6A8.5 8.5 0 1 1 21 11.5Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ),
          },
        ]
      : []),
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
    <div
      data-reader-theme={theme}
      aria-label="Classic Portfolio Reader View"
      className="classic-reader relative min-h-screen scroll-smooth font-sans"
    >
      {/* Compact Sticky Header */}
      <header className="classic-reader-header fixed inset-x-0 top-0 z-50 border-b border-[var(--reader-line)] bg-[var(--reader-header-bg)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <a
            href="#reader-top"
            className="flex items-center gap-2 text-base font-bold tracking-tight text-[var(--reader-fg)]"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 font-mono text-xs font-bold text-indigo-400">
              LB
            </span>
            <span>Portfolio</span>
          </a>

          <nav className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-5 border-r border-[var(--reader-line)] pr-4 lg:flex">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-xs font-medium text-[var(--reader-muted)] transition-colors hover:text-[var(--reader-fg)]"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {onOpenSearch && (
              <button
                type="button"
                data-testid="open-search-btn"
                onClick={onOpenSearch}
                aria-label={ui.palette.title}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 text-xs font-medium text-[var(--reader-muted)] transition-colors hover:border-indigo-400/35 hover:text-[var(--reader-fg)]"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
                <span className="hidden sm:inline">{ui.searchButtonLabel}</span>
                <kbd className="hidden rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] md:inline-block">
                  Ctrl K
                </kbd>
              </button>
            )}

            {onChangeLocale && (
              <LanguageToggle
                locale={locale}
                onChange={onChangeLocale}
                variant="reader"
              />
            )}

            <button
              type="button"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[var(--reader-muted)] transition-colors hover:border-indigo-400/35 hover:text-[var(--reader-fg)]"
            >
              {theme === "dark" ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" strokeLinecap="round" />
                </svg>
              )}
            </button>

            <button
              type="button"
              data-testid="back-to-book-btn"
              onClick={onBackToBook}
              className="inline-flex h-9 cursor-pointer items-center rounded-xl bg-indigo-400 px-3.5 text-xs font-semibold text-black transition-colors hover:bg-indigo-300"
            >
              {r.backToBook}
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section — compact, scannable, recruiter-first */}
      <section
        id="reader-top"
        className="relative px-4 pb-14 pt-28 sm:px-6 sm:pb-16 sm:pt-32"
      >
        <div className="reader-ambient pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-0 h-72 w-[44rem] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute -right-24 top-20 h-60 w-60 rounded-full bg-cyan-400/8 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>{ui.insideCover.openStatus}</span>
          </div>

          <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-white/55 sm:text-sm">
            {profile.name}
          </p>
          <h1 className="mt-2.5 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {profile.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/68 sm:text-lg sm:leading-8">
            {r.heroSummary}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={profile.cvPdfUrl}
              download="Le-Bao-Software-Developer-CV.pdf"
              className="rounded-xl bg-indigo-400 px-5 py-3 text-sm font-semibold text-black transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-300"
            >
              ⬇ {locale === "vi" ? "Tải CV PDF" : "Download CV (PDF)"}
            </a>
            <a
              href="#reader-experience"
              className="reader-cta-outline rounded-xl border border-white/10 bg-white/4 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/35 hover:bg-white/8"
            >
              {r.viewExperience}
            </a>
            <a
              href="#reader-contact"
              className="reader-cta-outline rounded-xl border border-white/10 bg-white/4 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/35 hover:bg-white/8"
            >
              {r.contactMe}
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section
        id="reader-about"
        className="scroll-mt-20 border-t border-[var(--reader-line)] px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="mx-auto max-w-5xl">
          <ReaderHeading eyebrow={r.aboutEyebrow} title={r.aboutTitle} />

          <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
            {/* Left Column: Portrait + Compact Education Card */}
            <div className="mx-auto flex w-full max-w-xs flex-col gap-4 lg:mx-0">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[0_16px_48px_rgba(0,0,0,0.24)]">
                <Image
                  src={profile.avatar}
                  alt={profile.name}
                  fill
                  sizes="260px"
                  className="object-cover"
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/4 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-indigo-300/90">
                  {r.educationTitle}
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {profile.education.university}
                </p>
                <p className="mt-0.5 text-xs text-white/55">
                  {r.itFaculty} · {profile.education.major}
                </p>
                <div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                    {r.gpaLabel}
                  </span>
                  <span className="font-mono text-xs font-semibold text-white">
                    {profile.education.gpa} ({profile.education.gpaTen})
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Bio + What I Bring */}
            <div className="space-y-6">
              <div className="space-y-4 text-[15px] leading-7 text-white/75">
                {profile.aboutParagraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/4 p-5 sm:p-6">
                <h3 className="text-base font-semibold text-white">
                  {ui.about.whatIBring}
                </h3>
                <ul className="mt-4 grid gap-3 text-sm leading-6 text-white/75 sm:grid-cols-2">
                  {profile.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/4 px-3.5 py-2.5"
                    >
                      <span className="mt-0.5 text-indigo-300">→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Work Experience Section */}
      <section
        id="reader-experience"
        className="scroll-mt-20 border-t border-[var(--reader-line)] px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="mx-auto max-w-5xl">
          <ReaderHeading
            eyebrow={r.experienceEyebrow}
            title={r.experienceTitle}
          />

          <div className="space-y-5">
            {experiences.map((exp) => (
              <article
                key={`${exp.role}-${exp.company}`}
                className="relative rounded-2xl border border-white/10 bg-white/4 p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-xl font-semibold text-white">
                        {exp.role}
                      </h3>
                      {exp.type && <ReaderPill size="xs">{exp.type}</ReaderPill>}
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-indigo-300/90">
                      {exp.company}
                    </p>
                  </div>
                  {exp.period && (
                    <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-white/75">
                      {exp.period}
                    </span>
                  )}
                </div>

                {exp.tags && exp.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {exp.tags.map((tag) => (
                      <ReaderPill key={tag} size="xs">
                        {tag}
                      </ReaderPill>
                    ))}
                  </div>
                )}

                {exp.details.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-white/8 pt-4 text-sm leading-6 text-white/75">
                    {exp.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section
        id="reader-projects"
        className="scroll-mt-20 border-t border-[var(--reader-line)] px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="mx-auto max-w-5xl">
          <ReaderHeading eyebrow={r.projectsEyebrow} title={r.projectsTitle} />

          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project.title}
                className="flex flex-col rounded-2xl border border-white/10 bg-white/4 p-5 transition-colors duration-200 hover:border-indigo-400/30 hover:bg-white/6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold leading-snug text-white">
                    {project.title}
                  </h3>
                  <span className="shrink-0 font-mono text-xs font-semibold text-indigo-300/80">
                    {project.index}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-6 text-white/65">
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <ReaderPill key={tag} size="xs">
                      {tag}
                    </ReaderPill>
                  ))}
                </div>

                <ul className="mt-4 space-y-2 text-sm leading-6 text-white/72">
                  {project.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400/80" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {(project.git || project.demo) && (
                  <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
                    {project.git && (
                      <a
                        href={project.git}
                        target="_blank"
                        rel="noreferrer"
                        className="reader-github-btn inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111827] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-indigo-400/40"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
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
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <path d="M14 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M10 14 20 4" strokeLinecap="round" strokeLinejoin="round" />
                          <path
                            d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Demo
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="reader-cta-outline inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-indigo-400/35 hover:bg-white/8"
            >
              <span>{r.viewMoreGithub}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* Skills & Certificates Section */}
      <section
        id="reader-skills"
        className="scroll-mt-20 border-t border-[var(--reader-line)] px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="mx-auto max-w-5xl">
          <ReaderHeading eyebrow={r.skillsEyebrow} title={r.skillsTitle} />

          <div className="grid gap-4 sm:grid-cols-2">
            {skillGroups.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-white/10 bg-white/4 p-5"
              >
                <h3 className="text-base font-semibold text-white">
                  {group.title}
                </h3>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <ReaderPill key={item} size="xs">
                      {item}
                    </ReaderPill>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/4 p-5 sm:p-6">
            <h3 className="text-base font-semibold text-white">
              {r.certificatesTitle}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {certificates.map((certificate) => (
                <div
                  key={certificate.title}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {certificate.title}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-white/55">
                      {certificate.date} · {certificate.issuer}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-300">
                    {certificate.score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="reader-contact"
        className="scroll-mt-20 border-t border-[var(--reader-line)] px-4 py-14 sm:px-6 sm:pb-20 sm:pt-16"
      >
        <div className="mx-auto max-w-3xl text-center">
          <ReaderHeading
            eyebrow={r.contactEyebrow}
            title={r.contactTitle}
            align="center"
          />

          <p className="text-base leading-7 text-white/68">
            {r.contactDesc}
          </p>

          <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
            <a
              href={profile.phoneHref}
              className="rounded-2xl border border-white/10 bg-white/4 p-4 transition-colors hover:border-indigo-400/35"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/45">
                {ui.contact.phoneLabel}
              </p>
              <p className="mt-1.5 text-sm font-medium text-white">
                {profile.phone}
              </p>
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="rounded-2xl border border-white/10 bg-white/4 p-4 transition-colors hover:border-indigo-400/35"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/45">
                {ui.contact.emailLabel}
              </p>
              <p className="mt-1.5 text-sm font-medium text-white">
                {profile.email}
              </p>
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center rounded-xl bg-indigo-400 px-6 py-3 text-sm font-semibold text-black shadow-[0_12px_32px_rgba(99,102,241,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-300"
            >
              {r.emailMe}
            </a>

            <div className="flex items-center gap-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition-colors hover:border-indigo-400/35 hover:text-white"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <p className="mt-10 border-t border-[var(--reader-line)] pt-6 text-xs text-white/45">
            {r.footerNote}
          </p>
        </div>
      </section>
    </div>
  );
}
