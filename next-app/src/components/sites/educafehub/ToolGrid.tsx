import type { CSSProperties } from "react";
import {
  Camera,
  Combine,
  Crop,
  FileArchive,
  FileImage,
  Files,
  IdCard,
  LayoutGrid,
  Minimize2,
  PenLine,
  Percent,
  Receipt,
  Repeat,
  Scale,
  ScanLine,
  ScanText,
  type LucideIcon,
} from "lucide-react";
import { TOOLS } from "@/data/tool-registry";
import { ScrollReveal } from "@/components/sites/educafehub/ScrollReveal";

// One professional Lucide icon per tool: purpose is clear at a glance,
// with one consistent stroke style across every card (ISC licence).
const TOOL_ICONS: Record<string, LucideIcon> = {
  "passport-photo": Camera,
  "exact-kb-photo": Scale,
  "signature-maker": PenLine,
  "photo-signature-joiner": Combine,
  "image-compressor": Minimize2,
  "document-scan-text-size": IdCard,
  "document-scanner": ScanLine,
  "document-auto-crop": Crop,
  "photo-to-text": ScanText,
  "image-to-pdf": FileImage,
  "pdf-compress": FileArchive,
  "file-converter": Repeat,
  "file-tools": Files,
  "receipt-bill-maker": Receipt,
  "marks-percentage-calculator": Percent,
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
        {TOOLS.map((tool, i) => {
          const Icon = TOOL_ICONS[tool.slug] ?? LayoutGrid;
          return (
            <ScrollReveal key={tool.slug} delay={Math.min(i, 15) * 0.05}>
              <a
                className="toolbox"
                href={`/tools/${tool.slug}/`}
                style={{ "--tc": COLORS[tool.slug] ?? "#0F766E" } as CSSProperties}
              >
                <span className="tb-no">Tool {i + 1}</span>
                <span className="tb-ic" aria-hidden="true">
                  <Icon size={28} strokeWidth={1.75} />
                </span>
                <span className="tb-name">
                  <span className="en-only">{tool.nameEn}</span>
                  <span className="hi-only">{tool.nameHi}</span>
                </span>
              </a>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
