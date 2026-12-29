"use client";

import { MIST_CLOUD_DATA_URI } from "./mistCloudDataUri";

interface AtelierMistOverlayProps {
  visible: boolean;
  mode: "loading" | "transition";
  eyebrow: string;
  title: string;
  statusText?: string;
  progressPct?: number;
  testId?: string;
}

/**
 * Volumetric billowing mist/cloud curtain & ornate rotating antique brass compass rose.
 * Uses 6 GPU-composited overlapping volumetric smoke/cloud plumes (`/assets/mist-cloud.webp`, 48 KB)
 * that roll & swirl across the screen while loading, then part dramatically left & right to reveal
 * the 3D Midnight Atelier room.
 */
export default function AtelierMistOverlay({
  visible,
  mode,
  eyebrow,
  title,
  statusText,
  progressPct,
  testId,
}: AtelierMistOverlayProps) {
  const isLoading = mode === "loading";

  const cloudBg = `url("${MIST_CLOUD_DATA_URI}")`;

  return (
    <div
      data-testid={testId}
      aria-hidden={!visible}
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity ${
        isLoading ? "z-40 duration-700" : "z-30 duration-300"
      } ${visible ? "opacity-100" : "opacity-0"}`}
    >
      {/* Deep midnight atmospheric backdrop */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          isLoading
            ? "bg-[#05070e]/92 backdrop-blur-md"
            : "bg-[#05070f]/82 backdrop-blur-sm"
        }`}
      />

      {/* LEFT VOLUMETRIC CLOUD BANK (parts smoothly off to the left when loading finishes) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-transform duration-1000 ease-out ${
          visible ? "translate-x-0 scale-100" : "-translate-x-40 scale-115"
        }`}
      >
        <div
          className="atelier-cloud-plume-a absolute -left-[18%] -top-[16%] h-[92%] w-[74%] bg-contain bg-center bg-no-repeat"
          style={{
            backgroundImage: cloudBg,
            opacity: isLoading ? 0.72 : 0.56,
          }}
        />
        <div
          className="atelier-cloud-plume-b absolute -bottom-[24%] -left-[10%] h-[96%] w-[78%] bg-contain bg-center bg-no-repeat"
          style={{
            backgroundImage: cloudBg,
            opacity: isLoading ? 0.80 : 0.62,
          }}
        />
        <div
          className="atelier-cloud-plume-c absolute left-[12%] top-[14%] h-[78%] w-[60%] bg-contain bg-center bg-no-repeat"
          style={{
            backgroundImage: cloudBg,
            opacity: isLoading ? 0.52 : 0.42,
          }}
        />
      </div>

      {/* RIGHT VOLUMETRIC CLOUD BANK (parts smoothly off to the right when loading finishes) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-transform duration-1000 ease-out ${
          visible ? "translate-x-0 scale-100" : "translate-x-40 scale-115"
        }`}
      >
        <div
          className="atelier-cloud-plume-d absolute -right-[16%] -top-[18%] h-[94%] w-[76%] bg-contain bg-center bg-no-repeat"
          style={{
            backgroundImage: cloudBg,
            opacity: isLoading ? 0.74 : 0.58,
          }}
        />
        <div
          className="atelier-cloud-plume-e absolute -bottom-[22%] -right-[12%] h-[98%] w-[78%] bg-contain bg-center bg-no-repeat"
          style={{
            backgroundImage: cloudBg,
            opacity: isLoading ? 0.78 : 0.60,
          }}
        />
        <div
          className="atelier-cloud-plume-f absolute right-[12%] top-[18%] h-[76%] w-[58%] bg-contain bg-center bg-no-repeat"
          style={{
            backgroundImage: cloudBg,
            opacity: isLoading ? 0.50 : 0.40,
          }}
        />
      </div>

      {/* Soft dark radial halo right behind the center compass & typography so white text pops over clouds */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 36% 42% at 50% 50%, rgba(5, 7, 15, 0.78) 0%, rgba(5, 7, 15, 0.34) 55%, rgba(5, 7, 15, 0.08) 100%)",
        }}
      />

      {/* Center Antique Brass Compass Rose + Typography */}
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center transition-transform duration-700 ${
          visible ? "scale-100" : "scale-95"
        }`}
      >
        <div
          className={`relative flex items-center justify-center ${
            isLoading ? "h-32 w-32 sm:h-36 sm:w-36" : "h-24 w-24 sm:h-28 sm:w-28"
          }`}
        >
          {/* Ambient golden compass halo */}
          <div
            aria-hidden="true"
            className="absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(229,201,148,0.34)_0%,rgba(212,176,117,0.10)_52%,transparent_76%)] blur-md"
          />

          {/* Ornate Multi-Ring Rotating Antique Brass Compass SVG */}
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full drop-shadow-[0_0_28px_rgba(229,201,148,0.42)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8e3b4" />
                <stop offset="48%" stopColor="#c89d54" />
                <stop offset="100%" stopColor="#7a5a26" />
              </linearGradient>
              <linearGradient id="needleNorth" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fde6b4" />
                <stop offset="100%" stopColor="#d49b42" />
              </linearGradient>
              <linearGradient id="needleSouth" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
            </defs>

            {/* Outer rotating brass bezel + degree ticks + cardinal markers */}
            <g className="atelier-compass-outer">
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="rgba(7, 10, 20, 0.84)"
                stroke="url(#brassRim)"
                strokeWidth="2.5"
              />
              <circle
                cx="100"
                cy="100"
                r="82"
                fill="none"
                stroke="#e5c994"
                strokeOpacity="0.38"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              {Array.from({ length: 24 }).map((_, i) => {
                const deg = i * 15;
                const isMajor = i % 6 === 0;
                return (
                  <line
                    key={deg}
                    x1="100"
                    y1={isMajor ? "12" : "15"}
                    x2="100"
                    y2={isMajor ? "23" : "20"}
                    stroke={isMajor ? "#f6dfb3" : "#d4b075"}
                    strokeOpacity={isMajor ? "0.95" : "0.52"}
                    strokeWidth={isMajor ? "2" : "1"}
                    transform={`rotate(${deg} 100 100)`}
                  />
                );
              })}
              <text x="100" y="36" textAnchor="middle" fill="#f7e2b5" fontSize="11" fontWeight="700" fontFamily="Georgia, serif">N</text>
              <text x="167" y="104" textAnchor="middle" fill="#d4b075" fontSize="9.5" fontWeight="600" fontFamily="Georgia, serif">E</text>
              <text x="100" y="172" textAnchor="middle" fill="#d4b075" fontSize="9.5" fontWeight="600" fontFamily="Georgia, serif">S</text>
              <text x="33" y="104" textAnchor="middle" fill="#d4b075" fontSize="9.5" fontWeight="600" fontFamily="Georgia, serif">W</text>
            </g>

            {/* Counter-rotating inner astrolabe star rose */}
            <g className="atelier-compass-inner">
              <circle
                cx="100"
                cy="100"
                r="56"
                fill="none"
                stroke="#e5c994"
                strokeOpacity="0.48"
                strokeWidth="1.2"
              />
              <circle
                cx="100"
                cy="100"
                r="44"
                fill="none"
                stroke="#818cf8"
                strokeOpacity="0.34"
                strokeWidth="0.9"
                strokeDasharray="2 4"
              />
              <polygon
                points="100,46 107,93 154,100 107,107 100,154 93,107 46,100 93,93"
                fill="rgba(212, 176, 117, 0.16)"
                stroke="#e5c994"
                strokeOpacity="0.58"
                strokeWidth="1"
              />
              <polygon
                points="100,62 104,96 138,100 104,104 100,138 96,104 62,100 96,96"
                fill="none"
                stroke="#f5dfb3"
                strokeOpacity="0.42"
                strokeWidth="0.9"
                transform="rotate(45 100 100)"
              />
            </g>

            {/* Oscillating magnetic brass compass needle */}
            <g className="atelier-compass-needle">
              <polygon points="100,34 108,100 100,92 92,100" fill="url(#needleNorth)" />
              <polygon points="100,166 108,100 100,108 92,100" fill="url(#needleSouth)" />
              <circle cx="100" cy="100" r="7.5" fill="#111626" stroke="#f6dfb3" strokeWidth="2" />
              <circle cx="100" cy="100" r="2.8" fill="#f6dfb3" />
            </g>
          </svg>
        </div>

        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.34em] text-[#f4d89b] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          {eyebrow}
        </p>
        <p
          className={`mt-1.5 font-serif font-bold tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] ${
            isLoading ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl"
          }`}
        >
          {title}
        </p>

        {isLoading && typeof progressPct === "number" && (
          <>
            <div className="mt-5 h-1.5 w-60 overflow-hidden rounded-full bg-white/15 shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#a67c37] via-[#e5c994] to-[#fff0c9] shadow-[0_0_12px_rgba(229,201,148,0.75)] transition-[width] duration-300 ease-out"
                style={{ width: `${Math.min(100, Math.max(6, progressPct))}%` }}
              />
            </div>
            {statusText && (
              <p className="mt-2.5 font-mono text-[11px] tracking-wide text-slate-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                {statusText}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
