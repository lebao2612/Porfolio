"use client";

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
 * Atmospheric Midnight Atelier mist/smoke curtain & ornate rotating brass compass rose.
 * - `mode="loading"`: Full drifting cloud/smoke veil covering the 3D scene while PBR models load;
 *   when `visible` flips false, left & right mist banks part smoothly outward revealing the 3D desk.
 * - `mode="transition"`: Lighter ethereal mist + spinning brass compass swept in at the peak of the
 *   1st-person POV pickup animation right before entering Achievements / Journey / Flipbook.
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

  return (
    <div
      data-testid={testId}
      aria-hidden={!visible}
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity ${
        isLoading ? "z-40 duration-700" : "z-30 duration-300"
      } ${visible ? "opacity-100" : "opacity-0"}`}
    >
      {/* Deep midnight base veil */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          isLoading
            ? "bg-[#05070e]/92 backdrop-blur-md"
            : "bg-[#05070f]/82 backdrop-blur-sm"
        }`}
      />

      {/* Left drifting mist/smoke bank — parts outward to the left when revealing the room */}
      <div
        aria-hidden="true"
        className={`atelier-mist-left absolute -inset-y-16 -left-1/4 w-[82%] transition-transform duration-1000 ease-out ${
          visible ? "translate-x-0 scale-100" : "-translate-x-28 scale-110"
        }`}
      />

      {/* Right drifting mist/smoke bank — parts outward to the right when revealing the room */}
      <div
        aria-hidden="true"
        className={`atelier-mist-right absolute -inset-y-16 -right-1/4 w-[82%] transition-transform duration-1000 ease-out ${
          visible ? "translate-x-0 scale-100" : "translate-x-28 scale-110"
        }`}
      />

      {/* Center warm amber-gold atmospheric mist glow behind the compass */}
      <div
        aria-hidden="true"
        className="atelier-mist-core absolute left-1/2 top-1/2 h-[420px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full"
      />

      {/* Foreground wispy rolling cloud veil */}
      <div
        aria-hidden="true"
        className={`atelier-mist-drift absolute -inset-12 transition-opacity duration-700 ${
          visible ? "opacity-85" : "opacity-0"
        }`}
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
            className="absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(229,201,148,0.28)_0%,rgba(212,176,117,0.08)_48%,transparent_74%)] blur-md"
          />

          {/* Ornate Multi-Ring Rotating Antique Brass Compass SVG */}
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full drop-shadow-[0_0_24px_rgba(229,201,148,0.34)]"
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
                fill="rgba(7, 10, 20, 0.72)"
                stroke="url(#brassRim)"
                strokeWidth="2.4"
              />
              <circle
                cx="100"
                cy="100"
                r="82"
                fill="none"
                stroke="#e5c994"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              {/* 24 fine degree tick marks around the brass bezel */}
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
                    strokeOpacity={isMajor ? "0.95" : "0.48"}
                    strokeWidth={isMajor ? "2" : "1"}
                    transform={`rotate(${deg} 100 100)`}
                  />
                );
              })}
              {/* Cardinal Letters */}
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
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              <circle
                cx="100"
                cy="100"
                r="44"
                fill="none"
                stroke="#818cf8"
                strokeOpacity="0.32"
                strokeWidth="0.9"
                strokeDasharray="2 4"
              />
              {/* 8-point antique compass rose geometry */}
              <polygon
                points="100,46 107,93 154,100 107,107 100,154 93,107 46,100 93,93"
                fill="rgba(212, 176, 117, 0.14)"
                stroke="#e5c994"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <polygon
                points="100,62 104,96 138,100 104,104 100,138 96,104 62,100 96,96"
                fill="none"
                stroke="#f5dfb3"
                strokeOpacity="0.4"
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

        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.34em] text-[#e5c994]/90">
          {eyebrow}
        </p>
        <p
          className={`mt-1.5 font-serif font-bold tracking-tight text-white ${
            isLoading ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl"
          }`}
        >
          {title}
        </p>

        {isLoading && typeof progressPct === "number" && (
          <>
            <div className="mt-5 h-1 w-60 overflow-hidden rounded-full bg-white/12">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#a67c37] via-[#e5c994] to-[#fff0c9] shadow-[0_0_12px_rgba(229,201,148,0.6)] transition-[width] duration-300 ease-out"
                style={{ width: `${Math.min(100, Math.max(6, progressPct))}%` }}
              />
            </div>
            {statusText && (
              <p className="mt-2.5 font-mono text-[11px] tracking-wide text-slate-300/85">
                {statusText}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
