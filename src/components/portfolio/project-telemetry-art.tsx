export function ProjectTelemetryArt({
  slug,
  index,
}: {
  slug: string;
  index: number;
}) {
  if (slug.includes("fraud")) {
    return (
      <div className="relative mb-5 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#060914] p-4">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-cyan-400/90">
          <span>STREAM // KAFKA → REDIS → ENSEMBLE</span>
          <span className="text-emerald-400">~3ms</span>
        </div>
        <svg
          viewBox="0 0 320 68"
          className="h-16 w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fraud-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <path
            d="M0 44 L36 44 L48 16 L60 54 L74 36 L112 36 L124 12 L138 56 L152 38 L194 38 L206 20 L218 48 L234 38 L320 38"
            fill="none"
            stroke="url(#fraud-grad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="16" r="3" fill="#22d3ee" />
          <circle cx="124" cy="12" r="3.5" fill="#10b981" />
          <circle cx="206" cy="20" r="3" fill="#a78bfa" />
        </svg>
      </div>
    );
  }

  if (slug.includes("teaching") || slug.includes("tds") || slug.includes("assistant")) {
    return (
      <div className="relative mb-5 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#060914] p-4">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-violet-300/90">
          <span>PIPELINE // SCRAPE → LLM → SCHEMA</span>
          <span className="text-emerald-400">87% PASS</span>
        </div>
        <svg
          viewBox="0 0 320 68"
          className="h-16 w-full"
          aria-hidden="true"
        >
          <line x1="36" y1="34" x2="284" y2="34" stroke="rgba(148,163,184,0.28)" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="16" y="20" width="54" height="28" rx="6" fill="rgba(124,58,237,0.18)" stroke="#7c3aed" strokeWidth="1.2" />
          <text x="43" y="37" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">QUERY</text>

          <rect x="94" y="20" width="58" height="28" rx="6" fill="rgba(6,182,212,0.16)" stroke="#06b6d4" strokeWidth="1.2" />
          <text x="123" y="37" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">GEMINI</text>

          <rect x="176" y="20" width="58" height="28" rx="6" fill="rgba(124,58,237,0.18)" stroke="#a78bfa" strokeWidth="1.2" />
          <text x="205" y="37" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">RUBRIC</text>

          <rect x="256" y="20" width="48" height="28" rx="6" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth="1.2" />
          <text x="280" y="37" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="monospace">JSON</text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative mb-5 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#060914] p-4">
      <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-cyan-400/90">
        <span>SIGNAL // ENSEMBLE + NLP</span>
        <span className="text-emerald-400">R² 0.98</span>
      </div>
      <svg
        viewBox="0 0 320 68"
        className="h-16 w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`quant-fill-${index}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(6,182,212,0.32)" />
            <stop offset="100%" stopColor="rgba(6,182,212,0)" />
          </linearGradient>
        </defs>
        <path
          d="M0 54 Q45 50 75 40 T150 34 T225 22 T320 12 L320 68 L0 68 Z"
          fill={`url(#quant-fill-${index})`}
        />
        <path
          d="M0 54 Q45 50 75 40 T150 34 T225 22 T320 12"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="225" cy="22" r="3" fill="#a78bfa" />
        <circle cx="316" cy="13" r="3.5" fill="#22d3ee" />
      </svg>
    </div>
  );
}
