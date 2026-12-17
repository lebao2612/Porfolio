"use client";

import type { Locale } from "@/data/portfolio";

interface LanguageToggleProps {
  locale: Locale;
  onChange: (next: Locale) => void;
  variant?: "studio" | "reader";
}

export default function LanguageToggle({
  locale,
  onChange,
  variant = "studio",
}: LanguageToggleProps) {
  const isStudio = variant === "studio";

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex h-9 items-center rounded-xl border p-0.5 font-mono text-[11px] font-semibold ${
        isStudio
          ? "border-white/12 bg-white/[0.06] backdrop-blur-md"
          : "border-white/10 bg-white/5"
      }`}
    >
      {(["en", "vi"] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            data-lang={code}
            onClick={() => onChange(code)}
            aria-pressed={active}
            aria-label={code === "en" ? "Switch to English" : "Chuyển sang Tiếng Việt"}
            className={`h-full cursor-pointer rounded-[9px] px-2.5 uppercase transition-colors duration-150 ${
              active
                ? isStudio
                  ? "bg-[#d4b075] text-[#0b0e18] shadow-[0_2px_10px_rgba(212,176,117,0.3)]"
                  : "bg-indigo-400 text-black"
                : isStudio
                  ? "text-slate-300/75 hover:text-white"
                  : "text-[var(--reader-muted)] hover:text-[var(--reader-fg)]"
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
