"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface ContactCardModalProps {
  open: boolean;
  locale: Locale;
  onClose: () => void;
  onOpenQuickResume: () => void;
}

export default function ContactCardModal({
  open,
  locale,
  onClose,
  onOpenQuickResume,
}: ContactCardModalProps) {
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);
  const { profile } = getPortfolioContent(locale);
  const isVi = locale === "vi";

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const copyValue = async (field: "email" | "phone", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2200);
    } catch {
      // Fallback: still show feedback if clipboard API is restricted
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1600);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isVi ? "Liên hệ & Hồ sơ nhanh" : "Quick Contact & Resume"}
      data-testid="contact-card-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060d]/78 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[480px] overflow-hidden rounded-3xl border border-[#d4b075]/30 bg-gradient-to-b from-[#111626]/98 to-[#0a0d17]/98 p-6 text-slate-100 shadow-[0_28px_90px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle warm top accent hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e5c994]/65 to-transparent"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#d4b075]/45 bg-[#181e30] shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
              <Image
                src={profile.avatar}
                alt={profile.name}
                fill
                sizes="64px"
                className="object-cover object-top"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                {isVi ? "Sẵn sàng nhận việc · Full-Stack / 3D" : "Open to Work · Full-Stack / 3D"}
              </div>
              <h2 className="mt-1.5 font-serif text-xl font-bold tracking-tight text-white">
                {profile.name}
              </h2>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#e5c994]/90">
                {profile.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="contact-modal-close"
            onClick={onClose}
            aria-label={isVi ? "Đóng hộp thoại" : "Close dialog"}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/5 text-slate-300 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Summary & Credentials */}
        <p className="mt-4 text-xs leading-relaxed text-slate-300/90">
          {profile.tagline} — {profile.education.university} (GPA {profile.education.gpa}) ·{" "}
          {profile.location}.
        </p>

        {/* Direct Contact Info */}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                Email
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="block truncate font-mono text-xs text-slate-100 transition-colors hover:text-[#f2d69d]"
              >
                {profile.email}
              </a>
            </div>
            <button
              type="button"
              data-testid="contact-copy-email"
              onClick={() => copyValue("email", profile.email)}
              className="shrink-0 cursor-pointer rounded-xl border border-[#d4b075]/35 bg-[#d4b075]/12 px-3 py-1.5 font-mono text-[11px] font-medium text-[#f2d69d] transition-colors hover:bg-[#d4b075]/22"
            >
              {copiedField === "email"
                ? isVi
                  ? "Đã chép ✓"
                  : "Copied ✓"
                : isVi
                  ? "Sao chép"
                  : "Copy"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                {isVi ? "Điện thoại / Zalo" : "Phone / Zalo"}
              </p>
              <a
                href={profile.phoneHref}
                className="block truncate font-mono text-xs text-slate-100 transition-colors hover:text-[#f2d69d]"
              >
                {profile.phone}
              </a>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {profile.zaloHref && (
                <a
                  href={profile.zaloHref}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-sky-400/35 bg-sky-500/12 px-2.5 py-1.5 font-mono text-[11px] font-medium text-sky-200 transition-colors hover:bg-sky-500/22"
                >
                  Zalo ↗
                </a>
              )}
              <button
                type="button"
                onClick={() => copyValue("phone", profile.phone)}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10"
              >
                {copiedField === "phone"
                  ? isVi
                    ? "Đã chép ✓"
                    : "Copied ✓"
                  : isVi
                    ? "Sao chép"
                    : "Copy"}
              </button>
            </div>
          </div>
        </div>

        {/* Social & Professional Profiles */}
        <div className="mt-3.5 grid grid-cols-3 gap-2">
          {profile.linkedin && (
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              data-testid="contact-link-linkedin"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/25 bg-sky-500/10 px-3 py-2 font-mono text-[11px] font-medium text-sky-200 transition-colors hover:border-sky-300/55 hover:bg-sky-500/18"
            >
              <span>LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          {profile.facebook && (
            <a
              href={profile.facebook}
              target="_blank"
              rel="noreferrer"
              data-testid="contact-link-facebook"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-3 py-2 font-mono text-[11px] font-medium text-indigo-200 transition-colors hover:border-indigo-300/55 hover:bg-indigo-500/18"
            >
              <span>Facebook</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            data-testid="contact-link-github"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:border-[#e5c994]/50 hover:bg-white/10 hover:text-white"
          >
            <span>GitHub</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Resume Action Buttons */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={profile.cvPdfUrl}
            download="Le-Bao-Software-Developer-CV.pdf"
            data-testid="contact-download-cv"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#e5c994]/60 bg-gradient-to-r from-[#d4b075]/28 to-[#e5c994]/20 px-4 py-2.5 text-xs font-semibold text-[#fdf2dc] shadow-[0_8px_24px_rgba(212,176,117,0.20)] transition-all hover:border-[#e5c994] hover:from-[#d4b075]/38 hover:to-[#e5c994]/30"
          >
            <span>⬇</span>
            <span>{isVi ? "Tải CV PDF (ATS)" : "Download CV (PDF)"}</span>
          </a>

          <button
            type="button"
            data-testid="contact-open-resume"
            onClick={() => {
              onClose();
              onOpenQuickResume();
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/[0.11]"
          >
            <span>📄</span>
            <span>{isVi ? "Xem CV Nhanh" : "Quick Reader CV"}</span>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-3 font-mono text-[11px] text-slate-400">
          <span>{profile.location}</span>
          <span className="text-slate-500">
            {isVi ? "Nhấn Esc để đóng" : "Press Esc to close"}
          </span>
        </div>
      </div>
    </div>
  );
}
