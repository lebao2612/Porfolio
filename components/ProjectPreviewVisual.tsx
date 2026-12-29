"use client";

import Image from "next/image";
import type { AchievementItem } from "@/data/studio";

interface ProjectPreviewVisualProps {
  item: AchievementItem;
  variant?: "card" | "modal";
}

/**
 * Renders a crisp visual preview for each Achievement card & Case Study modal:
 * - If `item.previewImage` is configured, renders the real screenshot/artwork via `next/image`.
 * - Otherwise renders a bespoke architectural product UI wireframe tailored to that project's
 *   exact domain (Real-time Social/WebRTC, Mobile Mapbox Dispatch, Corporate Landing, Storefront,
 *   Clinical Dashboard, or Arcade HUD) so every card is immediately visual & recruiter-scannable.
 */
export default function ProjectPreviewVisual({
  item,
  variant = "card",
}: ProjectPreviewVisualProps) {
  const heightClass = variant === "modal" ? "h-48 sm:h-56" : "h-36";

  if (item.previewImage) {
    return (
      <div
        data-testid={`project-preview-${item.id}`}
        className={`relative ${heightClass} w-full overflow-hidden rounded-xl border border-white/10 bg-[#070a14]`}
      >
        <Image
          src={item.previewImage}
          alt={item.title}
          fill
          sizes={variant === "modal" ? "(max-width: 768px) 100vw, 720px" : "(max-width: 768px) 100vw, 380px"}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090d1a]/80 via-transparent to-[#090d1a]/25"
        />
        <span className="absolute bottom-2.5 left-3 rounded-md border border-[#e5c994]/35 bg-[#090d1a]/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4dfb6] backdrop-blur-sm">
          Live Preview · {item.code}
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid={`project-preview-${item.id}`}
      className={`relative ${heightClass} w-full overflow-hidden rounded-xl border border-white/10 bg-[#070b17]`}
    >
      {/* Subtle architectural drafting grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      {item.id === "e-community" && (
        <div className="relative flex h-full flex-col justify-between p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400/80" />
              <span className="h-2 w-2 rounded-full bg-amber-300/80" />
              <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
              <span className="ml-1.5 font-mono text-[9px] text-slate-400">
                e-community.app/feed
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              WebRTC · Socket.io
            </span>
          </div>
          <div className="grid grid-cols-[1.35fr_0.9fr] gap-2">
            <div className="space-y-1.5 rounded-lg border border-white/10 bg-white/[0.04] p-2">
              <div className="flex items-center gap-1.5">
                <div className="h-4 w-4 rounded-full bg-gradient-to-br from-[#e5c994] to-indigo-400" />
                <div className="h-1.5 w-16 rounded bg-white/30" />
              </div>
              <div className="h-1.5 w-full rounded bg-white/15" />
              <div className="h-1.5 w-4/5 rounded bg-white/10" />
              <div className="flex gap-1.5 pt-0.5">
                <span className="rounded bg-[#d4b075]/20 px-1.5 py-0.5 font-mono text-[8px] text-[#f4dfb6]">
                  Live Feed
                </span>
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[8px] text-indigo-200">
                  JWT Auth
                </span>
              </div>
            </div>
            <div className="flex flex-col justify-between rounded-lg border border-indigo-400/25 bg-indigo-500/10 p-2">
              <span className="font-mono text-[8px] uppercase tracking-wider text-indigo-200">
                P2P Call
              </span>
              <div className="my-1 flex items-center justify-center gap-1.5">
                <div className="h-6 w-6 rounded-md border border-white/20 bg-white/10" />
                <div className="h-6 w-6 rounded-md border border-emerald-400/40 bg-emerald-500/15" />
              </div>
              <div className="h-1.5 w-full rounded-full bg-indigo-400/35" />
            </div>
          </div>
        </div>
      )}

      {item.id === "sayreal-mobile" && (
        <div className="relative flex h-full items-center justify-between gap-3 px-4 py-3">
          <div className="flex-1 space-y-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 font-mono text-[9px] text-sky-200">
              gRPC Stream · Mapbox
            </span>
            <p className="font-mono text-[10px] text-slate-300">
              Driver ETA · <span className="text-emerald-300">2 min</span>
            </p>
            <svg viewBox="0 0 140 42" className="h-9 w-full" aria-hidden="true">
              <path
                d="M8 34 C 34 32, 46 10, 78 14 C 102 17, 114 8, 132 10"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.2"
                strokeDasharray="4 3"
              />
              <circle cx="8" cy="34" r="4" fill="#34d399" />
              <circle cx="132" cy="10" r="4.5" fill="#e5c994" />
            </svg>
          </div>
          <div className="flex h-full w-24 shrink-0 flex-col justify-between rounded-2xl border border-white/18 bg-[#0e1529] p-2 shadow-lg">
            <div className="mx-auto h-1 w-8 rounded-full bg-white/20" />
            <div className="space-y-1">
              <div className="h-2 w-14 rounded bg-sky-400/35" />
              <div className="h-1.5 w-full rounded bg-white/15" />
            </div>
            <div className="rounded-lg bg-emerald-400/20 py-1 text-center font-mono text-[8px] font-semibold text-emerald-200">
              TRACKING
            </div>
          </div>
        </div>
      )}

      {item.id === "secom-landing" && (
        <div className="relative flex h-full flex-col justify-between p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#e5c994]">
              SECOM · Corporate Web
            </span>
            <span className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[8px] text-slate-300">
              Responsive
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2 space-y-1.5 rounded-lg border border-[#d4b075]/25 bg-gradient-to-br from-[#d4b075]/15 to-transparent p-2.5">
              <div className="h-2 w-24 rounded bg-white/75" />
              <div className="h-1.5 w-32 rounded bg-white/25" />
              <div className="mt-2 inline-block rounded bg-[#e5c994]/30 px-2 py-0.5 font-mono text-[8px] text-[#fdf2dc]">
                Hero CTA →
              </div>
            </div>
            <div className="flex flex-col justify-between gap-1.5">
              <div className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] p-1.5">
                <div className="font-mono text-[8px] text-emerald-300">DB Sync</div>
                <div className="mt-1 h-1 w-full rounded bg-emerald-400/35" />
              </div>
              <div className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] p-1.5">
                <div className="font-mono text-[8px] text-indigo-300">Internal UI</div>
                <div className="mt-1 h-1 w-4/5 rounded bg-indigo-400/35" />
              </div>
            </div>
          </div>
        </div>
      )}

      {item.id === "ecommerce-system" && (
        <div className="relative flex h-full flex-col justify-between p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] text-slate-300">Storefront · MERN API</span>
            <span className="rounded-full border border-[#d4b075]/35 bg-[#d4b075]/15 px-2 py-0.5 font-mono text-[8px] text-[#f4dfb6]">
              Cart · Orders
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((card) => (
              <div
                key={card}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-2"
              >
                <div className="h-7 rounded bg-gradient-to-br from-indigo-400/20 to-[#d4b075]/15" />
                <div className="mt-1.5 h-1.5 w-3/4 rounded bg-white/30" />
                <div className="mt-1 h-1 w-1/2 rounded bg-[#e5c994]/45" />
              </div>
            ))}
          </div>
        </div>
      )}

      {item.id === "medical-system" && (
        <div className="relative flex h-full flex-col justify-between p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] text-sky-200">Clinical Portal · Patient &amp; Doctor</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] text-emerald-300">
              REST API
            </span>
          </div>
          <div className="grid grid-cols-[1.15fr_1fr] gap-2">
            <div className="rounded-lg border border-sky-400/25 bg-sky-500/10 p-2">
              <div className="font-mono text-[8px] text-sky-200">Records Telemetry</div>
              <svg viewBox="0 0 110 34" className="mt-1 h-8 w-full" aria-hidden="true">
                <polyline
                  points="2,26 22,22 38,26 48,8 58,28 74,18 90,20 108,14"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
              </svg>
            </div>
            <div className="space-y-1.5 rounded-lg border border-white/10 bg-white/[0.04] p-2">
              <div className="h-1.5 w-14 rounded bg-white/35" />
              <div className="h-1.5 w-full rounded bg-white/15" />
              <div className="h-1.5 w-4/5 rounded bg-emerald-400/30" />
            </div>
          </div>
        </div>
      )}

      {item.id === "starlight-arcade-game" && (
        <div className="relative flex h-full flex-col justify-between bg-gradient-to-br from-[#0a0d22] via-[#131030] to-[#081224] p-3">
          <div className="flex items-center justify-between font-mono text-[9px]">
            <span className="text-indigo-200">SCORE 042,800</span>
            <span className="text-[#f4dfb6]">60 FPS · CANVAS 2D</span>
          </div>
          <svg viewBox="0 0 220 68" className="h-16 w-full" aria-hidden="true">
            <circle cx="24" cy="14" r="1.4" fill="#e5c994" opacity="0.8" />
            <circle cx="62" cy="48" r="1.2" fill="#818cf8" opacity="0.9" />
            <circle cx="144" cy="16" r="1.6" fill="#ffffff" opacity="0.7" />
            <circle cx="192" cy="42" r="1.4" fill="#38bdf8" opacity="0.85" />
            <polygon points="36,34 22,26 26,34 22,42" fill="#e5c994" />
            <line x1="42" y1="34" x2="112" y2="34" stroke="#38bdf8" strokeWidth="2" strokeDasharray="8 6" />
            <polygon points="154,24 166,34 154,44 142,34" fill="none" stroke="#f472b6" strokeWidth="2" />
            <circle cx="196" cy="34" r="10" fill="none" stroke="#818cf8" strokeWidth="1.6" strokeDasharray="4 3" />
          </svg>
        </div>
      )}

      {/* Fallback label for any future item */}
      {![
        "e-community",
        "sayreal-mobile",
        "secom-landing",
        "ecommerce-system",
        "medical-system",
        "starlight-arcade-game",
      ].includes(item.id) && (
        <div className="relative flex h-full items-center justify-center p-4">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#e5c994]">
            {item.code} · {item.title}
          </span>
        </div>
      )}
    </div>
  );
}
