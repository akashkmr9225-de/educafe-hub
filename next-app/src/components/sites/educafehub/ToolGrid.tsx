import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  Camera,
  Crop,
  FileArchive,
  FileImage,
  FilePlus2,
  FolderCog,
  IdCard,
  ImageDown,
  Maximize2,
  PenLine,
  Receipt,
  Repeat,
  ScanLine,
  ScanText,
  type LucideIcon,
} from "lucide-react";
import { TOOLS } from "@/data/tool-registry";
import { ScrollReveal } from "@/components/sites/educafehub/ScrollReveal";
import site from "@/content/site.json";

const TOOL_ICONS: Record<string, LucideIcon> = {
  "passport-photo": Camera,
  "exact-kb-photo": Maximize2,
  "signature-maker": PenLine,
  "photo-signature-joiner": FilePlus2,
  "image-compressor": ImageDown,
  "document-scan-text-size": IdCard,
  "document-scanner": ScanLine,
  "document-auto-crop": Crop,
  "photo-to-text": ScanText,
  "image-to-pdf": FileImage,
  "pdf-compress": FileArchive,
  "file-converter": Repeat,
  "file-tools": FolderCog,
  "receipt-bill-maker": Receipt,
  "marks-percentage-calculator": Calculator,
};

const TOOL_NOTES = site.home.toolNotes as Partial<Record<string, { en: string; hi: string }>>;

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
        {TOOLS.map((t, i) => {
          const Icon = TOOL_ICONS[t.slug] ?? FolderCog;
          const note = TOOL_NOTES[t.slug];
          return (
            <ScrollReveal key={t.slug} delay={Math.min(i, 12) * 0.035}>
              <Link className="toolbox" href={`/tools/${t.slug}/`} prefetch={false}>
                <span className="tb-top">
                  <span className="tb-ic" aria-hidden="true">
                    <Icon size={19} strokeWidth={1.9} />
                  </span>
                  <ArrowUpRight className="tb-arrow" size={16} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="tb-name">
                  <span className="en-only">{t.nameEn}</span>
                  <span className="hi-only">{t.nameHi}</span>
                </span>
                {note ? (
                  <span className="tb-desc">
                    <span className="en-only">{note.en}</span>
                    <span className="hi-only">{note.hi}</span>
                  </span>
                ) : null}
              </Link>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
