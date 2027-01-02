import { TOOLS } from "@/data/tool-registry";
import { ScrollReveal } from "@/components/sites/educafehub/ScrollReveal";

// Big, instantly-readable symbols (Sir's direction 2026-11-16: a new visitor must
// know in one second what each tool does). One emoji per tool + a generic fallback.
const ICONS: Record<string, string> = {
  "passport-photo": "📸",
  "exact-kb-photo": "🎯",
  "signature-maker": "\u270D\uFE0F",
  "photo-signature-joiner": "🧩",
  "image-to-pdf": "📄",
  "pdf-compress": "🗜\uFE0F",
  "image-compressor": "🤏",
  "file-converter": "🔄",
  "file-tools": "🗂\uFE0F",
  "receipt-bill-maker": "🧾",
  "marks-percentage-calculator": "%️⃣",
  "document-auto-crop": "✂️",
  "photo-to-text": "🔤",
  "document-scanner": "📠",
  "document-scan-text-size": "🪪",
  "student-photo-tracker": "📷",
};

const COLORS: Record<string, string> = {
  "passport-photo": "#0F766E",
  "exact-kb-photo": "#2563EB",
  "signature-maker": "#B45309",
  "photo-signature-joiner": "#0891B2",
  "image-to-pdf": "#DC2626",
  "pdf-compress": "#EA580C",
  "image-compressor": "#059669",
  "file-converter": "#4F46E5",
  "file-tools": "#CA8A04",
  "receipt-bill-maker": "#0D9488",
  "marks-percentage-calculator": "#16A34A",
  "document-auto-crop": "#65A30D",
  "photo-to-text": "#7C3AED",
  "document-scanner": "#0B3D2E",
  "document-scan-text-size": "#0F766E",
  "student-photo-tracker": "#EA580C",
};


export function ToolGrid() {
  return (
    <section id="tools" aria-label="Tools">
      <div className="sec-head">
        <h2 data-i18n="gridTitle">All tools</h2>
      </div>
      <p className="sec-sub" data-i18n="gridSub">
        Tap a tool to open it — each tool opens on its own page, with nothing else around it.
      </p>
      <div className="toolgrid">
        {TOOLS.map((t, i) => (
          <ScrollReveal key={t.slug} delay={Math.min(i, 15) * 0.05}>
          <a className="toolbox" href={`/tools/${t.slug}/`}>
            <span className="tb-no">Tool {i + 1}</span>
            <span className="tb-ic" aria-hidden="true" style={{ "--tc": COLORS[t.slug] || "#0F766E" } as React.CSSProperties}>
              <span className="tb-emoji">{ICONS[t.slug] || "🧰"}</span>
            </span>
            <span className="tb-name">
              <span className="en-only">{t.nameEn}</span>
              <span className="hi-only">{t.nameHi}</span>
            </span>
          </a>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
