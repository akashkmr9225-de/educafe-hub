"use client";

export type OutputKind = "passport" | "kb" | "signature" | "pdf" | "receipt";

export function HomeOutputArt({ kind = "passport" }: { kind?: OutputKind }) {
  if (kind === "passport") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" fill="#F2F6F5" />
        {[12, 47, 82, 117].map((x) => (
          <g key={`t-${x}`}>
            <rect x={x} y="14" width="30" height="39" rx="4" fill="#FFFDF8" stroke="#C5DDD9" strokeWidth="1.2" />
            <circle cx={x + 15} cy="27" r="6" fill="#0F766E" />
            <path d={`M${x + 6} 47c0-5 4-8 9-8s9 3 9 8`} fill="#0F766E" />
          </g>
        ))}
        {[12, 47, 82, 117].map((x) => (
          <g key={`b-${x}`}>
            <rect x={x} y="60" width="30" height="39" rx="4" fill="#FFFDF8" stroke="#C5DDD9" strokeWidth="1.2" />
            <circle cx={x + 15} cy="73" r="6" fill="#0B4F4A" />
            <path d={`M${x + 6} 93c0-5 4-8 9-8s9 3 9 8`} fill="#0B4F4A" />
          </g>
        ))}
      </svg>
    );
  }
  if (kind === "kb") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" fill="#F3EEE6" />
        <rect x="16" y="18" width="128" height="26" rx="6" fill="#FFFDF8" stroke="#DFD8CD" strokeWidth="1.2" />
        <text x="80" y="36" textAnchor="middle" fill="#0B4F4A" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">
          50 KB
        </text>
        <rect x="16" y="55" width="128" height="12" rx="6" fill="#DFD8CD" />
        <rect x="16" y="55" width="84" height="12" rx="6" fill="#0F766E" />
        <circle cx="100" cy="61" r="8.5" fill="#F59E0B" stroke="#0B4F4A" strokeWidth="2" />
        <rect x="16" y="79" width="36" height="17" rx="5" fill="#0F766E" />
        <text x="34" y="90.5" textAnchor="middle" fill="#FFFDF8" fontSize="8.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          JPG
        </text>
        <rect x="62" y="79" width="36" height="17" rx="5" fill="#FFFDF8" stroke="#DFD8CD" strokeWidth="1.2" />
        <text x="80" y="90.5" textAnchor="middle" fill="#57524B" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
          PNG
        </text>
        <rect x="108" y="79" width="36" height="17" rx="5" fill="#FFFDF8" stroke="#DFD8CD" strokeWidth="1.2" />
        <text x="126" y="90.5" textAnchor="middle" fill="#57524B" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
          WebP
        </text>
      </svg>
    );
  }
  if (kind === "signature") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" fill="#F2F6F5" />
        <rect x="14" y="20" width="132" height="72" rx="8" fill="#FFFDF8" stroke="#0F766E" strokeWidth="1.3" strokeDasharray="5 4" strokeOpacity="0.65" />
        <path
          d="M28 66c8-22 14-24 18-5 3 11 8-19 17-16 7 3 4 19 12 16 8-3 12-13 20-11 7 2 8 10 16 7 5-2 11-5 19-4"
          fill="none"
          stroke="#1C1A17"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="26" y1="77" x2="134" y2="77" stroke="#DFD8CD" strokeWidth="1.4" />
        <circle cx="132" cy="30" r="3" fill="#F59E0B" />
      </svg>
    );
  }
  if (kind === "pdf") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" fill="#F3EEE6" />
        <rect x="52" y="18" width="64" height="80" rx="6" fill="#E8F3F1" stroke="#99C2BC" strokeWidth="1.2" />
        <rect x="44" y="12" width="64" height="80" rx="6" fill="#FFFDF8" stroke="#0F766E" strokeWidth="1.4" />
        <rect x="54" y="23" width="38" height="11" rx="3" fill="#0F766E" />
        <text x="73" y="31" textAnchor="middle" fill="#FFFDF8" fontSize="6.8" fontWeight="700" fontFamily="system-ui, sans-serif">
          A4 PDF
        </text>
        <line x1="54" y1="45" x2="98" y2="45" stroke="#DFD8CD" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="55" x2="92" y2="55" stroke="#DFD8CD" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="65" x2="98" y2="65" stroke="#DFD8CD" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="75" x2="78" y2="75" stroke="#0B4F4A" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="96" cy="28.5" r="3" fill="#F59E0B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
      <rect width="160" height="112" rx="10" fill="#F2F6F5" />
      <rect x="28" y="14" width="104" height="84" rx="6" fill="#FFFDF8" stroke="#DFD8CD" strokeWidth="1.4" />
      <rect x="40" y="24" width="44" height="7" rx="3" fill="#0B4F4A" />
      <rect x="98" y="24" width="22" height="7" rx="3" fill="#F59E0B" />
      <line x1="40" y1="40" x2="120" y2="40" stroke="#ECE6DC" strokeWidth="1.2" />
      <rect x="40" y="48" width="52" height="6" rx="3" fill="#DFD8CD" />
      <rect x="102" y="48" width="18" height="6" rx="3" fill="#57524B" />
      <rect x="40" y="61" width="44" height="6" rx="3" fill="#DFD8CD" />
      <rect x="102" y="61" width="18" height="6" rx="3" fill="#57524B" />
      <line x1="40" y1="75" x2="120" y2="75" stroke="#ECE6DC" strokeWidth="1.2" />
      <rect x="40" y="82" width="32" height="7" rx="3" fill="#1C1A17" />
      <rect x="92" y="82" width="28" height="7" rx="3" fill="#0F766E" />
    </svg>
  );
}
