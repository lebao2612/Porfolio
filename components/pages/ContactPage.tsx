"use client";

import { useState, type FormEvent } from "react";
import BookPageShell from "@/components/BookPageShell";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface ContactPageProps {
  id: string;
  pageNumber: number;
  totalPages: number;
  side: "left" | "right";
  locale?: Locale;
}

export default function ContactPage({
  id,
  pageNumber,
  totalPages,
  side,
  locale = "en",
}: ContactPageProps) {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { profile, ui } = getPortfolioContent(locale);
  const cUi = ui.contact;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `[Portfolio Inquiry] Message from ${formData.name}`
    );
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setSubmitted(false), 4000);
  };

  const stopDrag = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <BookPageShell
      id={id}
      pageNumber={pageNumber}
      totalPages={totalPages}
      side={side}
      locale={locale}
      chapter={cUi.chapter}
    >
      <div className="space-y-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8a6532]">
            {cUi.eyebrow}
          </p>
          <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#18181b]">
            {cUi.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#52525b]">
            {cUi.subtitle}
          </p>
        </div>

        {/* Direct Contact Cards */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a
            href={profile.phoneHref}
            data-pageflip-ignore="true"
            onMouseDown={stopDrag}
            onTouchStart={stopDrag}
            onClick={stopDrag}
            className="cursor-pointer rounded-xl border border-[#18181b]/10 bg-white/75 p-3 transition-colors hover:border-[#3730a3]/35"
          >
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#71717a]">
              {cUi.phoneLabel}
            </p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-[#18181b]">
              {profile.phone}
            </p>
          </a>

          <button
            type="button"
            data-pageflip-ignore="true"
            onMouseDown={stopDrag}
            onTouchStart={stopDrag}
            onClick={(e) => {
              e.stopPropagation();
              handleCopyEmail();
            }}
            className="cursor-pointer rounded-xl border border-[#18181b]/10 bg-white/75 p-3 text-left transition-colors hover:border-[#3730a3]/35"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#71717a]">
                {cUi.emailLabel}
              </p>
              <span className="font-mono text-[9.5px] font-semibold text-[#3730a3]">
                {copied ? cUi.copied : cUi.copy}
              </span>
            </div>
            <p className="mt-0.5 truncate font-mono text-xs font-semibold text-[#18181b]">
              {profile.email}
            </p>
          </button>
        </div>

        {/* Social & Direct Channels */}
        <div
          data-pageflip-ignore="true"
          onMouseDown={stopDrag}
          onTouchStart={stopDrag}
          className="flex flex-wrap items-center gap-1.5"
        >
          {profile.linkedin && (
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              onClick={stopDrag}
              className="rounded-lg border border-[#18181b]/12 bg-white/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#1d4ed8] transition-colors hover:border-[#3730a3]/45"
            >
              LinkedIn ↗
            </a>
          )}
          {profile.facebook && (
            <a
              href={profile.facebook}
              target="_blank"
              rel="noreferrer"
              onClick={stopDrag}
              className="rounded-lg border border-[#18181b]/12 bg-white/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#3730a3] transition-colors hover:border-[#3730a3]/45"
            >
              Facebook ↗
            </a>
          )}
          {profile.zaloHref && (
            <a
              href={profile.zaloHref}
              target="_blank"
              rel="noreferrer"
              onClick={stopDrag}
              className="rounded-lg border border-[#18181b]/12 bg-white/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0369a1] transition-colors hover:border-[#0369a1]/45"
            >
              Zalo · {profile.zalo} ↗
            </a>
          )}
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            onClick={stopDrag}
            className="rounded-lg border border-[#18181b]/12 bg-white/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#18181b] transition-colors hover:border-[#18181b]/40"
          >
            GitHub ↗
          </a>
        </div>

        {/* Interactive Message Composer (isolated from page-flip drag handlers) */}
        <form
          onSubmit={handleSubmit}
          data-pageflip-ignore="true"
          onMouseDown={stopDrag}
          onTouchStart={stopDrag}
          className="space-y-2.5 rounded-xl border border-[#18181b]/10 bg-white/80 p-3.5"
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6532]">
            {cUi.sendNote}
          </p>

          <div>
            <label htmlFor="contact-name" className="mb-1 block text-[11px] font-semibold text-[#27272a]">
              {cUi.yourName}
            </label>
            <input
              id="contact-name"
              type="text"
              required
              placeholder={cUi.namePlaceholder}
              value={formData.name}
              onMouseDown={stopDrag}
              onTouchStart={stopDrag}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border border-[#18181b]/15 bg-[#faf6ed] px-3 py-2 text-xs text-[#18181b] placeholder-[#a1a1aa] focus:border-[#3730a3] focus:outline-none focus:ring-2 focus:ring-[#3730a3]/15"
            />
          </div>

          <div>
            <label htmlFor="contact-email" className="mb-1 block text-[11px] font-semibold text-[#27272a]">
              {cUi.emailAddress}
            </label>
            <input
              id="contact-email"
              type="email"
              required
              placeholder={cUi.emailPlaceholder}
              value={formData.email}
              onMouseDown={stopDrag}
              onTouchStart={stopDrag}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full rounded-lg border border-[#18181b]/15 bg-[#faf6ed] px-3 py-2 text-xs text-[#18181b] placeholder-[#a1a1aa] focus:border-[#3730a3] focus:outline-none focus:ring-2 focus:ring-[#3730a3]/15"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="mb-1 block text-[11px] font-semibold text-[#27272a]">
              {cUi.messageLabel}
            </label>
            <textarea
              id="contact-message"
              rows={3}
              required
              placeholder={cUi.messagePlaceholder}
              value={formData.message}
              onMouseDown={stopDrag}
              onTouchStart={stopDrag}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full resize-none rounded-lg border border-[#18181b]/15 bg-[#faf6ed] px-3 py-2 text-xs text-[#18181b] placeholder-[#a1a1aa] focus:border-[#3730a3] focus:outline-none focus:ring-2 focus:ring-[#3730a3]/15"
            />
          </div>

          <button
            type="submit"
            onMouseDown={stopDrag}
            onTouchStart={stopDrag}
            className="w-full cursor-pointer rounded-lg bg-[#3730a3] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#312e81] focus:outline-none focus:ring-2 focus:ring-[#3730a3]/50"
          >
            {submitted ? cUi.draftOpened : cUi.composeBtn}
          </button>
        </form>
      </div>
    </BookPageShell>
  );
}
