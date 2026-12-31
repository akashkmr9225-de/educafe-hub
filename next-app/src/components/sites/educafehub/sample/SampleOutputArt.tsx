"use client";

export type OutputKind = "passport" | "kb" | "signature" | "pdf" | "receipt";

export function SampleOutputArt({ kind }: { kind: OutputKind }) {
  if (kind === "passport") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" fill="#FFF7ED" />
        {[12, 47, 82, 117].map((x) => (
          <g key={`t-${x}`}>
            <rect x={x} y="14" width="30" height="39" rx="4" fill="#FFFFFF" stroke="#DCD0C2" strokeWidth="1.2" />
            <circle cx={x + 15} cy="27" r="6" fill="#2F1706" />
            <path d={`M${x + 6} 47c0-5 4-8 9-8s9 3 9 8`} fill="#2F1706" />
          </g>
        ))}
        {[12, 47, 82, 117].map((x) => (
          <g key={`b-${x}`}>
            <rect x={x} y="60" width="30" height="39" rx="4" fill="#FFFFFF" stroke="#DCD0C2" strokeWidth="1.2" />
            <circle cx={x + 15} cy="73" r="6" fill="#624C41" />
            <path d={`M${x + 6} 93c0-5 4-8 9-8s9 3 9 8`} fill="#624C41" />
          </g>
        ))}
      </svg>
    );
  }
  if (kind === "kb") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" fill="#FFF1E0" />
        <rect x="16" y="18" width="128" height="24" rx="6" fill="#FFFFFF" stroke="#DCD0C2" strokeWidth="1.2" />
        <text x="80" y="34" textAnchor="middle" fill="#2A150A" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">
          50 KB
        </text>
        <rect x="16" y="54" width="128" height="14" rx="7" fill="#E8D8C6" />
        <rect x="16" y="54" width="84" height="14" rx="7" fill="#2F1706" />
        <circle cx="100" cy="61" r="9" fill="#FFC580" stroke="#2F1706" strokeWidth="2" />
        <rect x="16" y="80" width="36" height="16" rx="5" fill="#2F1706" />
        <text x="34" y="91" textAnchor="middle" fill="#FFF1E0" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
          JPG
        </text>
        <rect x="62" y="80" width="36" height="16" rx="5" fill="#FFFFFF" stroke="#DCD0C2" strokeWidth="1.2" />
        <text x="80" y="91" textAnchor="middle" fill="#624C41" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
          PNG
        </text>
        <rect x="108" y="80" width="36" height="16" rx="5" fill="#FFFFFF" stroke="#DCD0C2" strokeWidth="1.2" />
        <text x="126" y="91" textAnchor="middle" fill="#624C41" fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
          WebP
        </text>
      </svg>
    );
  }
  if (kind === "signature") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" fill="#F6EDE3" />
        <rect x="14" y="20" width="132" height="72" rx="8" fill="#FFFFFF" stroke="#B89C7D" strokeWidth="1.4" strokeDasharray="5 4" />
        <path
          d="M28 66c8-22 14-24 18-5 3 11 8-19 17-16 7 3 4 19 12 16 8-3 12-13 20-11 7 2 8 10 16 7 5-2 11-5 19-4"
          fill="none"
          stroke="#2A150A"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="26" y1="77" x2="134" y2="77" stroke="#DCD0C2" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === "pdf") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" fill="#FFEDD7" />
        <rect x="52" y="18" width="64" height="80" rx="6" fill="#E8D8C6" stroke="#B89C7D" strokeWidth="1.2" />
        <rect x="44" y="12" width="64" height="80" rx="6" fill="#FFFFFF" stroke="#2F1706" strokeWidth="1.4" />
        <rect x="54" y="23" width="38" height="10" rx="3" fill="#2F1706" />
        <text x="73" y="31" textAnchor="middle" fill="#FFF1E0" fontSize="6.8" fontWeight="700" fontFamily="system-ui, sans-serif">
          A4 PDF
        </text>
        <line x1="54" y1="44" x2="98" y2="44" stroke="#DCD0C2" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="54" x2="92" y2="54" stroke="#DCD0C2" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="64" x2="98" y2="64" stroke="#DCD0C2" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="74" x2="78" y2="74" stroke="#B89C7D" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
      <rect width="160" height="112" rx="10" fill="#FFF7ED" />
      <rect x="28" y="14" width="104" height="84" rx="6" fill="#FFFFFF" stroke="#DCD0C2" strokeWidth="1.4" />
      <rect x="40" y="24" width="44" height="7" rx="3" fill="#2F1706" />
      <rect x="98" y="24" width="22" height="7" rx="3" fill="#FFC580" />
      <line x1="40" y1="40" x2="120" y2="40" stroke="#EFE4D7" strokeWidth="1.2" />
      <rect x="40" y="48" width="52" height="6" rx="3" fill="#DCD0C2" />
      <rect x="102" y="48" width="18" height="6" rx="3" fill="#624C41" />
      <rect x="40" y="61" width="44" height="6" rx="3" fill="#DCD0C2" />
      <rect x="102" y="61" width="18" height="6" rx="3" fill="#624C41" />
      <line x1="40" y1="75" x2="120" y2="75" stroke="#EFE4D7" strokeWidth="1.2" />
      <rect x="40" y="82" width="32" height="7" rx="3" fill="#2A150A" />
      <rect x="92" y="82" width="28" height="7" rx="3" fill="#2F1706" />
    </svg>
  );
}
