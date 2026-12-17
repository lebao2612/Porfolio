"use client";

import { getPortfolioContent, type Locale } from "@/data/portfolio";

interface SoundToggleProps {
  soundEnabled: boolean;
  locale?: Locale;
  onToggle: (enabled: boolean) => void;
}

export default function SoundToggle({
  soundEnabled,
  locale = "en",
  onToggle,
}: SoundToggleProps) {
  const ui = getPortfolioContent(locale).ui;

  return (
    <button
      type="button"
      onClick={() => onToggle(!soundEnabled)}
      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-2.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-all duration-200 hover:border-[#d4b075]/45 hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#d4b075]/50"
      aria-label={soundEnabled ? "Mute page flip sound" : "Enable page flip sound"}
      aria-pressed={soundEnabled}
      title={soundEnabled ? ui.soundMuteAria : ui.soundEnableAria}
    >
      {soundEnabled ? (
        <svg className="h-4 w-4 text-[#e5c994]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.9" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18.36 5.64a9 9 0 0 1 0 12.72" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.9" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="22" y1="9" x2="16" y2="15" strokeLinecap="round" />
          <line x1="16" y1="9" x2="22" y2="15" strokeLinecap="round" />
        </svg>
      )}
      <span className="hidden lg:inline">{soundEnabled ? ui.soundOn : ui.soundMuted}</span>
    </button>
  );
}
