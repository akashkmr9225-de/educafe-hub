"use client";

export type OutputKind =
  | "passport"
  | "kb"
  | "signature"
  | "joiner"
  | "pdf"
  | "pdfCompress"
  | "imgCompress"
  | "marks"
  | "receipt"
  | "convert"
  | "fileTools"
  | "autoCrop"
  | "ocr"
  | "scanner"
  | "scanTextSize"
  | "tracker";

const bgStyle = { fill: "var(--im-soft)" };
const cardStyle = { fill: "var(--im-surface)", stroke: "var(--im-line)", strokeWidth: 1.2 };
const accentStyle = { fill: "var(--im-teal)" };
const deepStyle = { fill: "var(--im-teal-deep)" };
const inkStyle = { fill: "var(--im-ink)" };
const mutedStyle = { fill: "var(--im-muted)" };
const btnInkStyle = { fill: "var(--im-btn-ink)" };

export function HomeOutputArt({ kind = "passport" }: { kind?: OutputKind }) {
  if (kind === "passport") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        {[12, 47, 82, 117].map((x) => (
          <g key={`t-${x}`}>
            <rect x={x} y="14" width="30" height="39" rx="4" style={cardStyle} />
            <circle cx={x + 15} cy="27" r="6" style={accentStyle} />
            <path d={`M${x + 6} 47c0-5 4-8 9-8s9 3 9 8`} style={accentStyle} />
          </g>
        ))}
        {[12, 47, 82, 117].map((x) => (
          <g key={`b-${x}`}>
            <rect x={x} y="60" width="30" height="39" rx="4" style={cardStyle} />
            <circle cx={x + 15} cy="73" r="6" style={deepStyle} />
            <path d={`M${x + 6} 93c0-5 4-8 9-8s9 3 9 8`} style={deepStyle} />
          </g>
        ))}
      </svg>
    );
  }
  if (kind === "kb") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="16" y="18" width="128" height="26" rx="6" style={cardStyle} />
        <text x="80" y="36" textAnchor="middle" style={inkStyle} fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">
          50 KB
        </text>
        <rect x="16" y="55" width="128" height="12" rx="6" fill="var(--im-line)" />
        <rect x="16" y="55" width="84" height="12" rx="6" style={accentStyle} />
        <circle cx="100" cy="61" r="8.5" fill="var(--im-teal)" stroke="var(--im-surface)" strokeWidth="2" />
        <rect x="16" y="79" width="36" height="17" rx="5" style={accentStyle} />
        <text x="34" y="90.5" textAnchor="middle" style={btnInkStyle} fontSize="8.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          JPG
        </text>
        <rect x="62" y="79" width="36" height="17" rx="5" style={cardStyle} />
        <text x="80" y="90.5" textAnchor="middle" style={mutedStyle} fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
          PNG
        </text>
        <rect x="108" y="79" width="36" height="17" rx="5" style={cardStyle} />
        <text x="126" y="90.5" textAnchor="middle" style={mutedStyle} fontSize="8.5" fontWeight="600" fontFamily="system-ui, sans-serif">
          WebP
        </text>
      </svg>
    );
  }
  if (kind === "signature") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="14" y="20" width="132" height="72" rx="8" fill="var(--im-surface)" stroke="var(--im-teal)" strokeWidth="1.3" strokeDasharray="5 4" strokeOpacity="0.7" />
        <path
          d="M28 66c8-22 14-24 18-5 3 11 8-19 17-16 7 3 4 19 12 16 8-3 12-13 20-11 7 2 8 10 16 7 5-2 11-5 19-4"
          fill="none"
          stroke="var(--im-ink)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="26" y1="77" x2="134" y2="77" stroke="var(--im-line)" strokeWidth="1.4" />
        <circle cx="132" cy="30" r="3" style={accentStyle} />
      </svg>
    );
  }
  if (kind === "joiner") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="46" y="10" width="68" height="92" rx="8" style={cardStyle} />
        <rect x="54" y="17" width="52" height="48" rx="5" fill="var(--im-teal-tint)" stroke="var(--im-line)" strokeWidth="1" />
        <circle cx="80" cy="33" r="9" style={accentStyle} />
        <path d="M65 60c0-8 7-13 15-13s15 5 15 13" style={accentStyle} />
        <rect x="54" y="71" width="52" height="23" rx="4" style={cardStyle} />
        <path d="M60 85c5-8 8-7 10-1 3 5 6-8 10-6 4 2 4 6 9 4 3-1 6-2 10-1" fill="none" stroke="var(--im-ink)" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "pdf") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="52" y="18" width="64" height="80" rx="6" fill="var(--im-teal-tint)" stroke="var(--im-teal-line)" strokeWidth="1.2" />
        <rect x="44" y="12" width="64" height="80" rx="6" fill="var(--im-surface)" stroke="var(--im-teal)" strokeWidth="1.4" />
        <rect x="54" y="23" width="38" height="11" rx="3" style={accentStyle} />
        <text x="73" y="31" textAnchor="middle" style={btnInkStyle} fontSize="6.8" fontWeight="700" fontFamily="system-ui, sans-serif">
          A4 PDF
        </text>
        <line x1="54" y1="45" x2="98" y2="45" stroke="var(--im-line)" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="55" x2="92" y2="55" stroke="var(--im-line)" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="65" x2="98" y2="65" stroke="var(--im-line)" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="54" y1="75" x2="78" y2="75" stroke="var(--im-teal-deep)" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "pdfCompress") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="16" y="16" width="52" height="72" rx="6" style={cardStyle} />
        <text x="42" y="48" textAnchor="middle" style={mutedStyle} fontSize="10" fontWeight="700" fontFamily="system-ui, sans-serif">2 MB</text>
        <line x1="26" y1="60" x2="58" y2="60" stroke="var(--im-line)" strokeWidth="3" strokeLinecap="round" />
        <line x1="26" y1="70" x2="52" y2="70" stroke="var(--im-line)" strokeWidth="3" strokeLinecap="round" />
        <path d="M74 52h18m0 0-5-5m5 5-5 5" fill="none" stroke="var(--im-teal)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="98" y="30" width="46" height="58" rx="6" fill="var(--im-teal-tint)" stroke="var(--im-teal)" strokeWidth="1.5" />
        <text x="121" y="59" textAnchor="middle" style={inkStyle} fontSize="10" fontWeight="800" fontFamily="system-ui, sans-serif">180 KB</text>
        <rect x="108" y="68" width="26" height="11" rx="3" style={accentStyle} />
        <text x="121" y="76" textAnchor="middle" style={btnInkStyle} fontSize="6.5" fontWeight="700" fontFamily="system-ui, sans-serif">PDF</text>
      </svg>
    );
  }
  if (kind === "imgCompress") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="18" y="14" width="124" height="56" rx="7" style={cardStyle} />
        <circle cx="46" cy="34" r="7" fill="var(--im-teal-tint)" stroke="var(--im-teal)" strokeWidth="1.5" />
        <path d="M30 62l22-18 18 14 14-12 24 16z" style={accentStyle} opacity="0.85" />
        <rect x="18" y="80" width="124" height="10" rx="5" fill="var(--im-line)" />
        <rect x="18" y="80" width="76" height="10" rx="5" style={accentStyle} />
        <circle cx="94" cy="85" r="7" fill="var(--im-teal)" stroke="var(--im-surface)" strokeWidth="2" />
      </svg>
    );
  }
  if (kind === "marks") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="16" y="14" width="128" height="84" rx="7" style={cardStyle} />
        {[
          { y: 27, w: 62 },
          { y: 42, w: 72 },
          { y: 57, w: 54 },
        ].map((row) => (
          <g key={row.y}>
            <rect x="26" y={row.y} width="80" height="7" rx="3.5" fill="var(--im-soft)" />
            <rect x="26" y={row.y} width={row.w} height="7" rx="3.5" style={accentStyle} />
          </g>
        ))}
        <line x1="26" y1="72" x2="134" y2="72" stroke="var(--im-line)" strokeWidth="1.2" />
        <text x="28" y="88" style={mutedStyle} fontSize="9.5" fontWeight="600" fontFamily="system-ui, sans-serif">Sample %</text>
        <rect x="92" y="77" width="42" height="15" rx="4" style={accentStyle} />
        <text x="113" y="87.5" textAnchor="middle" style={btnInkStyle} fontSize="8.5" fontWeight="700" fontFamily="system-ui, sans-serif">82%</text>
      </svg>
    );
  }
  if (kind === "convert") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="14" y="28" width="50" height="56" rx="8" style={cardStyle} />
        <text x="39" y="60" textAnchor="middle" style={inkStyle} fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">WebP</text>
        <path d="M70 48h20m0 0-5-5m5 5-5 5M90 64H70m0 0 5-5m-5 5 5 5" fill="none" stroke="var(--im-teal)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="96" y="28" width="50" height="56" rx="8" style={accentStyle} />
        <text x="121" y="60" textAnchor="middle" style={btnInkStyle} fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">JPG</text>
      </svg>
    );
  }
  if (kind === "fileTools") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="16" y="18" width="38" height="48" rx="6" style={cardStyle} />
        <rect x="24" y="30" width="22" height="5" rx="2.5" fill="var(--im-line)" />
        <rect x="24" y="40" width="18" height="5" rx="2.5" fill="var(--im-line)" />
        <rect x="61" y="18" width="38" height="48" rx="6" fill="var(--im-teal-tint)" stroke="var(--im-teal)" strokeWidth="1.2" />
        <rect x="69" y="30" width="22" height="5" rx="2.5" style={accentStyle} />
        <rect x="69" y="40" width="18" height="5" rx="2.5" style={accentStyle} />
        <rect x="106" y="18" width="38" height="48" rx="6" style={cardStyle} />
        <text x="125" y="46" textAnchor="middle" style={inkStyle} fontSize="10" fontWeight="700" fontFamily="system-ui, sans-serif">Aa</text>
        <rect x="16" y="76" width="128" height="20" rx="6" style={accentStyle} />
        <text x="80" y="89.5" textAnchor="middle" style={btnInkStyle} fontSize="8.5" fontWeight="700" fontFamily="system-ui, sans-serif">Merge · Split · Resize</text>
      </svg>
    );
  }
  if (kind === "autoCrop") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <polygon points="34,24 128,16 136,92 26,96" fill="var(--im-surface)" stroke="var(--im-teal)" strokeWidth="1.8" />
        <line x1="46" y1="42" x2="114" y2="38" stroke="var(--im-line)" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="46" y1="56" x2="118" y2="52" stroke="var(--im-line)" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="44" y1="70" x2="96" y2="68" stroke="var(--im-teal-deep)" strokeWidth="3.5" strokeLinecap="round" />
        {[[34,24],[128,16],[136,92],[26,96]].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="5.5" fill="var(--im-teal)" stroke="var(--im-surface)" strokeWidth="2" />
        ))}
      </svg>
    );
  }
  if (kind === "ocr") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="14" y="16" width="54" height="80" rx="6" style={cardStyle} />
        <rect x="22" y="28" width="38" height="4" rx="2" fill="var(--im-line)" />
        <rect x="22" y="38" width="32" height="4" rx="2" fill="var(--im-line)" />
        <rect x="22" y="48" width="38" height="4" rx="2" fill="var(--im-line)" />
        <rect x="22" y="58" width="28" height="4" rx="2" fill="var(--im-line)" />
        <path d="M74 56h12m0 0-4-4m4 4-4 4" fill="none" stroke="var(--im-teal)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="92" y="16" width="54" height="80" rx="6" fill="var(--im-teal-tint)" stroke="var(--im-teal)" strokeWidth="1.4" />
        <text x="119" y="48" textAnchor="middle" style={inkStyle} fontSize="13" fontWeight="800" fontFamily="system-ui, sans-serif">A / अ</text>
        <rect x="102" y="60" width="34" height="16" rx="4" style={accentStyle} />
        <text x="119" y="71" textAnchor="middle" style={btnInkStyle} fontSize="7.5" fontWeight="700" fontFamily="system-ui, sans-serif">.TXT</text>
      </svg>
    );
  }
  if (kind === "scanner") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="22" y="16" width="116" height="80" rx="7" style={cardStyle} />
        <line x1="16" y1="52" x2="144" y2="52" stroke="var(--im-teal)" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="34" y="28" width="46" height="6" rx="3" style={inkStyle} />
        <rect x="34" y="39" width="76" height="5" rx="2.5" fill="var(--im-line)" />
        <rect x="34" y="64" width="26" height="18" rx="4" fill="#1C1A17" />
        <rect x="67" y="64" width="26" height="18" rx="4" fill="#7D807C" />
        <rect x="100" y="64" width="26" height="18" rx="4" style={accentStyle} />
      </svg>
    );
  }
  if (kind === "scanTextSize") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="16" y="14" width="128" height="54" rx="7" fill="var(--im-surface)" stroke="var(--im-teal)" strokeWidth="1.5" />
        <rect x="26" y="24" width="28" height="32" rx="4" fill="var(--im-teal-tint)" />
        <circle cx="40" cy="36" r="5" style={accentStyle} />
        <path d="M32 52c0-4 3.5-7 8-7s8 3 8 7" style={accentStyle} />
        <rect x="62" y="26" width="66" height="6" rx="3" fill="var(--im-line)" />
        <rect x="62" y="38" width="52" height="5" rx="2.5" fill="var(--im-line)" />
        <rect x="62" y="49" width="40" height="5" rx="2.5" style={accentStyle} />
        <rect x="16" y="76" width="38" height="20" rx="5" fill="var(--im-teal-tint)" stroke="var(--im-teal-line)" strokeWidth="1" />
        <text x="35" y="89" textAnchor="middle" style={inkStyle} fontSize="7.5" fontWeight="700" fontFamily="system-ui, sans-serif">Crop</text>
        <rect x="61" y="76" width="38" height="20" rx="5" fill="var(--im-teal-tint)" stroke="var(--im-teal-line)" strokeWidth="1" />
        <text x="80" y="89" textAnchor="middle" style={inkStyle} fontSize="7.5" fontWeight="700" fontFamily="system-ui, sans-serif">OCR</text>
        <rect x="106" y="76" width="38" height="20" rx="5" style={accentStyle} />
        <text x="125" y="89" textAnchor="middle" style={btnInkStyle} fontSize="7.5" fontWeight="700" fontFamily="system-ui, sans-serif">KB</text>
      </svg>
    );
  }
  if (kind === "tracker") {
    return (
      <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
        <rect width="160" height="112" rx="10" style={bgStyle} />
        <rect x="16" y="14" width="128" height="84" rx="7" style={cardStyle} />
        {[24, 48, 72].map((y, i) => (
          <g key={y}>
            <rect x="24" y={y} width="26" height="18" rx="4" fill="var(--im-teal-tint)" stroke="var(--im-line)" strokeWidth="1" />
            <circle cx="37" cy={y + 7} r="3.5" style={accentStyle} />
            <path d={`M31 ${y + 16}c1-3.5 11-3.5 12 0`} style={accentStyle} />
            <rect x="56" y={y + 3} width={i === 1 ? 44 : 58} height="5" rx="2.5" fill="var(--im-line)" />
            <rect x="56" y={y + 11} width="34" height="4" rx="2" fill="var(--im-line)" opacity="0.7" />
            {i < 2 ? (
              <path d={`M122 ${y + 9}l4 4 7-8`} fill="none" stroke="var(--im-teal)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <circle cx="128" cy={y + 9} r="6" fill="none" stroke="var(--im-line)" strokeWidth="2" />
            )}
          </g>
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 112" width="160" height="112" aria-hidden="true">
      <rect width="160" height="112" rx="10" style={bgStyle} />
      <rect x="28" y="14" width="104" height="84" rx="6" style={cardStyle} />
      <rect x="40" y="24" width="44" height="7" rx="3" style={deepStyle} />
      <rect x="98" y="24" width="22" height="7" rx="3" style={accentStyle} />
      <line x1="40" y1="40" x2="120" y2="40" stroke="var(--im-line)" strokeWidth="1.2" />
      <rect x="40" y="48" width="52" height="6" rx="3" fill="var(--im-line)" />
      <rect x="102" y="48" width="18" height="6" rx="3" style={mutedStyle} />
      <rect x="40" y="61" width="44" height="6" rx="3" fill="var(--im-line)" />
      <rect x="102" y="61" width="18" height="6" rx="3" style={mutedStyle} />
      <line x1="40" y1="75" x2="120" y2="75" stroke="var(--im-line)" strokeWidth="1.2" />
      <rect x="40" y="82" width="32" height="7" rx="3" style={inkStyle} />
      <rect x="92" y="82" width="28" height="7" rx="3" style={accentStyle} />
    </svg>
  );
}
