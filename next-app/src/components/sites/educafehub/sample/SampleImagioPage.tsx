"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  Combine,
  Crop,
  FileArchive,
  FileImage,
  Files,
  Globe,
  GraduationCap,
  HardDrive,
  IdCard,
  Layers,
  Minimize2,
  Palette,
  PenLine,
  Percent,
  Scale,
  Receipt,
  Repeat,
  ScanLine,
  ScanText,
  Search,
  SlidersHorizontal,
  X,
  type LucideIcon,
} from "lucide-react";
import site from "@/content/site.json";
import { TOOLS } from "@/data/tool-registry";
import { searchToolsByIntent } from "@/data/tool-search";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { AuthProvider, useAuth } from "@/components/sites/educafehub/Hero";
import { getAuthState, watchAuthState } from "@/components/sites/educafehub/runtime/auth-helpers";
import { getGoogleSession } from "@/components/sites/educafehub/runtime/supabase-auth";
import { Footer } from "@/components/sites/educafehub/Legal";
import {
  HomeMotionRoot,
  MOTION_EASE,
  SectionReveal3D,
  useHydratedReducedMotion,
  usePauseOffscreen,
} from "@/components/sites/educafehub/HomeMotion";
import { HomeTicker } from "@/components/sites/educafehub/HomeTicker";
import { getLang, onLangChange, setLang } from "@/components/sites/educafehub/runtime/state";
import { HomeOutputArt, type OutputKind } from "@/components/sites/educafehub/HomeOutputArt";
import { InstallAppButton } from "@/components/sites/educafehub/InstallAppButton";
import CircularCarousel, { type CircularCarouselItem } from "@/components/sites/educafehub/CircularCarousel";

const ED = site.home.editorial;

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
  "marks-percentage-calculator": Scale,
  "student-photo-tracker": GraduationCap,
};

const TRUST_STRIP_ITEMS: { id: string; Icon: LucideIcon; en: string; hi: string }[] = [
  { id: "tools16", Icon: Layers, en: "16 in-browser tools", hi: "16 इन-ब्राउज़र टूल" },
  { id: "bilingual", Icon: Globe, en: "English & Hindi", hi: "अंग्रेज़ी और हिंदी" },
  { id: "privacy", Icon: HardDrive, en: "No-upload privacy", hi: "बिना अपलोड गोपनीयता" },
  { id: "exact", Icon: SlidersHorizontal, en: "Exact-KB & 300 DPI", hi: "ठीक KB और 300 DPI" },
  { id: "scan", Icon: ScanLine, en: "Document scan & OCR", hi: "दस्तावेज़ स्कैन और OCR" },
];

const ARC_TOOL_ICONS: Record<string, string> = {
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
  "marks-percentage-calculator": "🧮",
  "document-auto-crop": "✂️",
  "photo-to-text": "🔤",
  "document-scanner": "📠",
  "document-scan-text-size": "🪪",
  "student-photo-tracker": "🎓",
};

export const ARC_TOOL_SUBS: Record<string, { en: string; hi: string }> = {
  "passport-photo": { en: "35×45 mm sheet", hi: "35×45 मिमी शीट" },
  "exact-kb-photo": { en: "20, 50, 100 KB JPG", hi: "20, 50, 100 KB JPG" },
  "signature-maker": { en: "300×120 clean JPG", hi: "300×120 साफ़ JPG" },
  "photo-signature-joiner": { en: "Joiner with KB limit", hi: "KB सीमा के साथ जोड़" },
  "image-to-pdf": { en: "Photos to one PDF", hi: "फ़ोटो से एक PDF" },
  "pdf-compress": { en: "Fit portal limits", hi: "पोर्टल सीमा में फिट" },
  "image-compressor": { en: "Smaller photo size", hi: "कम फ़ोटो साइज़" },
  "file-converter": { en: "JPG PNG WebP", hi: "JPG PNG WebP" },
  "file-tools": { en: "Split merge resize", hi: "बाँटें जोड़ें बदलें" },
  "receipt-bill-maker": { en: "Fee receipt print", hi: "फ़ीस रसीद प्रिंट" },
  "marks-percentage-calculator": { en: "% division CGPA", hi: "% श्रेणी CGPA" },
  "document-auto-crop": { en: "Straighten corners", hi: "कोने सीधे करें" },
  "photo-to-text": { en: "English + Hindi OCR", hi: "अंग्रेज़ी + हिंदी OCR" },
  "document-scanner": { en: "B&W grey colour", hi: "B&W ग्रे रंगीन" },
  "document-scan-text-size": { en: "Crop text exact KB", hi: "क्रॉप टेक्स्ट ठीक KB" },
  "student-photo-tracker": { en: "Class photos renamed", hi: "कक्षा फ़ोटो नाम सहित" },
};

function HeroToolArc({
  activeLang,
  prefersReduced,
}: {
  activeLang: "en" | "hi";
  prefersReduced: boolean;
}) {
  const arcRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const countRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0.26);
  const lastShownRef = useRef(-1);
  const tiltRef = useRef({ x: -6, y: 12 });
  const pointerCardRef = useRef(0);
  const dragVelRef = useRef(0);

  useEffect(() => {
    const arc = arcRef.current;
    if (!arc) return;

    const BASE = 0.26;
    const total = TOOLS.length;
    let dragX: number | null = null;
    let dragMoved = 0;
    let lastDragT = 0;

    const applyLayout = (forceCount = false) => {
      const offset = offsetRef.current;
      const W = arc.clientWidth;
      const R = Math.max(104, Math.min(560, W * (W < 641 ? 0.36 : 0.47)));
      for (let i = 0; i < total; i++) {
        const w = cardRefs.current[i];
        if (!w) continue;
        let d = (((i - offset) % total) + total) % total;
        if (d > total / 2) d -= total;
        const ang = d * 0.42;
        const x = Math.sin(ang) * R;
        const y = (1 - Math.cos(ang)) * (W < 641 ? 92 : 135);
        const ad = Math.abs(d);
        const c = Math.exp(-(d * d) / (2 * 0.55 * 0.55));
        const pd = d - pointerCardRef.current;
        const prox = Math.exp(-(pd * pd) / (2 * 0.9 * 0.9));
        const bv = Math.max(-4, Math.min(4, dragVelRef.current));
        const skew = -bv * 3.2 * prox;
        const stretch = (Math.min(0.16, Math.abs(bv) * 0.035) + (dragX !== null ? 0.03 : 0)) * prox;
        const sc = Math.max(0.58, 1 - ad * 0.11);
        w.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(d * 12).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        const t = Math.min(1, Math.max(0, (ad - 2.15) / 0.9));
        const op = 1 - t * t * (3 - 2 * t);
        w.style.opacity = op.toFixed(3);
        w.style.visibility = op <= 0.001 ? "hidden" : "visible";
        w.style.zIndex = String(20 - Math.round(ad * 2));
        w.style.pointerEvents = ad <= 2.02 ? "auto" : "none";
      }

      const centre = ((Math.round(offset) % total) + total) % total;
      if (forceCount || centre !== lastShownRef.current) {
        lastShownRef.current = centre;
        const tool = TOOLS[centre];
        if (countRef.current && tool) {
          countRef.current.textContent = activeLang === "hi" ? tool.nameHi : tool.nameEn;
        }
      }
    };

    applyLayout(true);

    // No wheel handler: page scrolls normally over cards.
    const onPointerDown = (e: PointerEvent) => { dragX = e.clientX; dragMoved = 0; lastDragT = performance.now(); };
    const onPointerMove = (e: PointerEvent) => {
      const rect = arc.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      tiltRef.current = { x: (0.5 - py) * 16, y: (px - 0.5) * 28 };
      pointerCardRef.current = ((e.clientX - rect.left) - rect.width / 2) / 140;
      if (dragX === null) return;
      const dx = e.clientX - dragX; dragX = e.clientX; dragMoved += Math.abs(dx);
      const now = performance.now(); const dt = Math.max(1, now - lastDragT) / 1000; lastDragT = now;
      dragVelRef.current += ((-dx / 140 / dt) - dragVelRef.current) * 0.35;
      offsetRef.current -= dx / 140; applyLayout(true);
    };
    const onPointerUp = () => { dragX = null; };
    const onClickCapture = (e: MouseEvent) => {
      if (dragMoved > 8) { e.preventDefault(); e.stopPropagation(); dragMoved = 0; }
    };
    const onArrow = (e: Event) => {
      const dir = (e as CustomEvent<number>).detail || 1;
      if (prefersReduced) { offsetRef.current += dir; applyLayout(true); }
      else velocityRef.current = Math.max(-2.2, Math.min(2.2, velocityRef.current + dir * 1.1));
    };
    const onResize = () => applyLayout(false);
    arc.style.touchAction = "pan-y";
    arc.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    arc.addEventListener("click", onClickCapture, true);
    arc.addEventListener("arc-step", onArrow);
    window.addEventListener("resize", onResize);
    const cleanup = () => {
      arc.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      arc.removeEventListener("click", onClickCapture, true);
      arc.removeEventListener("arc-step", onArrow);
      window.removeEventListener("resize", onResize);
    };
    if (prefersReduced) return cleanup;

    let rafId = 0;
    let lastT = performance.now();
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { rootMargin: "80px" });
    io.observe(arc);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (!onScreen || document.hidden) { rafId = requestAnimationFrame(frame); return; }
      velocityRef.current += (BASE - velocityRef.current) * Math.min(1, dt * 1.4);
      if (dragX === null) dragVelRef.current += (0 - dragVelRef.current) * Math.min(1, dt * 6);
      offsetRef.current += velocityRef.current * dt;
      applyLayout(false);
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      cleanup();
    };
  }, [activeLang, prefersReduced]);

  return (
    <>
      <div
        ref={arcRef}
        className="im-fan-arc"
        title={activeLang === "hi" ? "अगले टूल के लिए यहाँ क्लिक करें" : "Click here to spin next tool"}
      >
        {TOOLS.map((tool, i) => {
          const icon = ARC_TOOL_ICONS[tool.slug] ?? "🧰";
          return (
            <div
              key={tool.slug}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="v8-card"
            >
              <Link href={`/tools/${tool.slug}/`} prefetch={false}>
                <span className="v8-iconwrap" aria-hidden="true">
                  <span className="v8-icon" style={{ animationDelay: `${-i * 0.37}s` }}>{icon}</span>
                </span>
                <span className="v8-title">
                  <span className="en-only">{tool.nameEn}</span>
                  <span className="hi-only">{tool.nameHi}</span>
                </span>
              </Link>
            </div>
          );
        })}
      </div>
      <div style={{display:"flex",gap:12,justifyContent:"center",marginTop:4}}>
        <button type="button" aria-label="Previous tool" onClick={() => arcRef.current?.dispatchEvent(new CustomEvent("arc-step",{detail:-1}))} style={{width:44,height:44,borderRadius:999,border:"1px solid var(--im-line)",background:"var(--im-surface)",color:"var(--im-ink)",cursor:"pointer",fontSize:20}}>‹</button>
        <button type="button" aria-label="Next tool" onClick={() => arcRef.current?.dispatchEvent(new CustomEvent("arc-step",{detail:1}))} style={{width:44,height:44,borderRadius:999,border:"1px solid var(--im-line)",background:"var(--im-surface)",color:"var(--im-ink)",cursor:"pointer",fontSize:20}}>›</button>
      </div>
      <div ref={countRef} className="v8-count" aria-live="off" />
    </>
  );
}

const READY_ITEMS: {
  kind: OutputKind;
  slug: string;
  t: { en: string; hi: string };
  m: { en: string; hi: string };
}[] = [
  { kind: "passport", slug: "passport-photo", t: site.home.previewPassportTitle, m: site.home.previewPassportMeta },
  { kind: "kb", slug: "exact-kb-photo", t: site.home.previewKbTitle, m: site.home.previewKbMeta },
  { kind: "signature", slug: "signature-maker", t: site.home.previewSignTitle, m: site.home.previewSignMeta },
  { kind: "joiner", slug: "photo-signature-joiner", t: { en: "Photo + Signature", hi: "फ़ोटो + हस्ताक्षर" }, m: { en: "Combined JPG · KB limit", hi: "एक JPG · KB सीमा" } },
  { kind: "pdf", slug: "image-to-pdf", t: site.home.previewPdfTitle, m: site.home.previewPdfMeta },
  { kind: "pdfCompress", slug: "pdf-compress", t: { en: "PDF Compress", hi: "PDF छोटा करें" }, m: { en: "Fit portal MB/KB limit", hi: "पोर्टल साइज़ में फिट" } },
  { kind: "imgCompress", slug: "image-compressor", t: { en: "Image Compressor", hi: "इमेज कंप्रेसर" }, m: { en: "Live quality slider", hi: "लाइव क्वालिटी स्लाइडर" } },
  { kind: "marks", slug: "marks-percentage-calculator", t: { en: "Marks & % Calc", hi: "अंक और % कैल्क" }, m: { en: "Sample % · CGPA × 9.5", hi: "नमूना % · CGPA × 9.5" } },
  { kind: "receipt", slug: "receipt-bill-maker", t: { en: "Receipt / Bill", hi: "रसीद / बिल" }, m: { en: "Printable sample slip", hi: "प्रिंट-तैयार नमूना रसीद" } },
  { kind: "convert", slug: "file-converter", t: { en: "File Converter", hi: "फ़ाइल कन्वर्टर" }, m: { en: "JPG · PNG · WebP swap", hi: "JPG · PNG · WebP बदलें" } },
  { kind: "fileTools", slug: "file-tools", t: { en: "File Tools", hi: "फ़ाइल टूल्स" }, m: { en: "Merge · Split · Resize", hi: "जोड़ें · बाँटें · बदलें" } },
  { kind: "autoCrop", slug: "document-auto-crop", t: { en: "Auto Crop", hi: "ऑटो क्रॉप" }, m: { en: "Straighten 4 corners", hi: "4 कोने सीधे करें" } },
  { kind: "ocr", slug: "photo-to-text", t: { en: "Photo to Text", hi: "फ़ोटो से टेक्स्ट" }, m: { en: "English + Hindi OCR", hi: "अंग्रेज़ी + हिंदी OCR" } },
  { kind: "scanner", slug: "document-scanner", t: { en: "Doc Scanner", hi: "डॉक स्कैनर" }, m: { en: "B&W · Gray · Colour", hi: "B&W · ग्रे · रंगीन" } },
  { kind: "scanTextSize", slug: "document-scan-text-size", t: { en: "Scan Text & KB", hi: "स्कैन टेक्स्ट और KB" }, m: { en: "Crop · OCR · Exact KB", hi: "क्रॉप · OCR · ठीक KB" } },
  { kind: "tracker", slug: "student-photo-tracker", t: { en: "Student Photo Tracker", hi: "छात्र फ़ोटो ट्रैकर" }, m: { en: "Excel list · Serial_Name ZIP", hi: "Excel सूची · Serial_Name ZIP" } },
];

function SampleLangToggle() {
  const prefersReduced = useHydratedReducedMotion();
  const activeLang = useSyncExternalStore(onLangChange, getLang, () => "en" as const);
  return (
    <div className="im-lang-grp" role="group" aria-label="Language">
      <button
        type="button"
        id="langEn"
        className="im-lang-btn"
        aria-pressed={activeLang === "en"}
        onClick={() => setLang("en")}
      >
        {activeLang === "en" && !prefersReduced ? (
          <motion.span
            layoutId="im-lang-indicator"
            className="im-lang-plate"
            transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.55 }}
            aria-hidden="true"
          />
        ) : null}
        <motion.span
          key={activeLang === "en" ? "en-on" : "en-off"}
          className="im-lang-lbl"
          initial={activeLang === "en" && !prefersReduced ? { transform: "scale(1.1, 0.88)" } : false}
          animate={{ transform: "scale(1, 1)" }}
          transition={{ type: "spring", stiffness: 520, damping: 22, mass: 0.45 }}
        >
          EN
        </motion.span>
      </button>
      <button
        type="button"
        id="langHi"
        className="im-lang-btn"
        aria-pressed={activeLang === "hi"}
        onClick={() => setLang("hi")}
      >
        {activeLang === "hi" && !prefersReduced ? (
          <motion.span
            layoutId="im-lang-indicator"
            className="im-lang-plate"
            transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.55 }}
            aria-hidden="true"
          />
        ) : null}
        <motion.span
          key={activeLang === "hi" ? "hi-on" : "hi-off"}
          className="im-lang-lbl"
          initial={activeLang === "hi" && !prefersReduced ? { transform: "scale(1.1, 0.88)" } : false}
          animate={{ transform: "scale(1, 1)" }}
          transition={{ type: "spring", stiffness: 520, damping: 22, mass: 0.45 }}
        >
          हिंदी
        </motion.span>
      </button>
    </div>
  );
}


const THEME_STORAGE_KEY = "educafe-theme";
type ThemeId =
  | "light-saffron"
  | "white"
  | "dark"
  | "saffron"
  | "teal-cream"
  | "sky-blue"
  | "rose"
  | "mint"
  | "royal-purple"
  | "charcoal-gold";

const THEME_OPTIONS: { id: ThemeId; en: string; hi: string; swatch: string }[] = [
  { id: "light-saffron", en: "Light Saffron", hi: "हल्का केसरिया", swatch: "#F5D0A2" },
  { id: "white", en: "White", hi: "सफ़ेद", swatch: "#FFFFFF" },
  { id: "dark", en: "Dark", hi: "डार्क", swatch: "#1E1C19" },
  { id: "saffron", en: "Saffron", hi: "केसरिया", swatch: "#E28B34" },
  { id: "teal-cream", en: "Teal Cream", hi: "टील क्रीम", swatch: "#0F766E" },
  { id: "sky-blue", en: "Sky Blue", hi: "आसमानी नीला", swatch: "#0284C7" },
  { id: "rose", en: "Rose", hi: "गुलाब", swatch: "#E11D48" },
  { id: "mint", en: "Mint", hi: "पुदीना", swatch: "#059669" },
  { id: "royal-purple", en: "Royal Purple", hi: "शाही बैंगनी", swatch: "#7C3AED" },
  { id: "charcoal-gold", en: "Charcoal Gold", hi: "चारकोल गोल्ड", swatch: "#D4A017" },
];

function applyTheme(theme: ThemeId) {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", theme);
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

function ThemeSwitcher({ activeLang }: { activeLang: "en" | "hi" }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>("light-saffron");
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();

  useEffect(() => {
    try {
      const current = document.documentElement.getAttribute("data-theme") as ThemeId | null;
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
      const candidate = saved && THEME_OPTIONS.some((o) => o.id === saved) ? saved : current;
      if (candidate && THEME_OPTIONS.some((o) => o.id === candidate)) {
        setTheme(candidate);
        document.documentElement.setAttribute("data-theme", candidate);
      }
    } catch {
      // keep default light-saffron
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const currentOpt = THEME_OPTIONS.find((o) => o.id === theme) ?? THEME_OPTIONS[0];
  const label = activeLang === "hi" ? "रंग थीम बदलें" : "Change color theme";

  const focusItem = (idx: number) => {
    const next = (idx + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    itemRefs.current[next]?.focus();
  };

  return (
    <div ref={wrapRef} className="im-theme-wrap" data-theme-switcher="true">
      <button
        ref={btnRef}
        type="button"
        className="im-theme-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`${label}: ${activeLang === "hi" ? currentOpt.hi : currentOpt.en}`}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
            if (!open) {
              e.preventDefault();
              setOpen(true);
              requestAnimationFrame(() => {
                const activeIdx = Math.max(0, THEME_OPTIONS.findIndex((o) => o.id === theme));
                itemRefs.current[activeIdx]?.focus();
              });
            }
          } else if (e.key === "Escape" && open) {
            e.preventDefault();
            setOpen(false);
          }
        }}
      >
        <Palette size={17} strokeWidth={1.9} aria-hidden="true" />
        <span className="im-theme-swatch" style={{ background: currentOpt.swatch }} aria-hidden="true" />
        <span className="im-theme-lbl">{activeLang === "hi" ? "थीम" : "Theme"}</span>
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={activeLang === "hi" ? "रंग थीम चुनें" : "Choose color theme"}
          className="im-theme-menu"
          onKeyDown={(e) => {
            const idx = itemRefs.current.findIndex((el) => el === document.activeElement);
            if (e.key === "ArrowDown") {
              e.preventDefault();
              focusItem(idx + 1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              focusItem(idx - 1);
            } else if (e.key === "Home") {
              e.preventDefault();
              focusItem(0);
            } else if (e.key === "End") {
              e.preventDefault();
              focusItem(THEME_OPTIONS.length - 1);
            } else if (e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
              btnRef.current?.focus();
            }
          }}
        >
          {THEME_OPTIONS.map((opt, idx) => {
            const selected = opt.id === theme;
            return (
              <button
                key={opt.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                className={`im-theme-opt${selected ? " is-selected" : ""}`}
                onClick={() => {
                  setTheme(opt.id);
                  applyTheme(opt.id);
                  setOpen(false);
                  btnRef.current?.focus();
                }}
              >
                <span className="im-theme-swatch" style={{ background: opt.swatch }} aria-hidden="true" />
                <span className="im-theme-opt-name">
                  {activeLang === "hi" ? opt.hi : opt.en}
                </span>
                {selected ? <Check size={15} strokeWidth={2.5} aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function TopSignInBox({ activeLang }: { activeLang: "en" | "hi" }) {
  const auth = useAuth();
  const [who, setWho] = useState(() => { try { return getGoogleSession()?.name || getAuthState().profile?.name || ""; } catch { return ""; } }); const [avatar, setAvatar] = useState(() => { try { return getGoogleSession()?.avatar || ""; } catch { return ""; } }); const [toast, setToast] = useState("");
  useEffect(() => { const sync=(st?:any)=>{let g:any=null; try{g=getGoogleSession()}catch{} const name=g?.name||st?.profile?.name||getAuthState().profile?.name||(g?.email?String(g.email).split("@")[0]:""); setWho(name); setAvatar(g?.avatar||""); if(name&&(g as any)?.login_at&&Date.now()-(g as any).login_at<600000&&sessionStorage.getItem("educafe-login-toast")!==String((g as any).login_at)){sessionStorage.setItem("educafe-login-toast",String((g as any).login_at)); setToast(`Login successful — Welcome, ${name.split(/\s+/)[0]}!`); setTimeout(()=>setToast(""),6000)}}; sync(); try{const ae=sessionStorage.getItem("educafe_auth_error"); if(ae){sessionStorage.removeItem("educafe_auth_error"); setToast(ae); setTimeout(()=>setToast(""),8000)}}catch{} const off=watchAuthState(sync); const onA=()=>sync(); window.addEventListener("educafe-auth",onA); window.addEventListener("focus",onA); window.addEventListener("pageshow",onA); document.addEventListener("visibilitychange",onA); const iv=setInterval(sync,1500); return ()=>{off(); window.removeEventListener("educafe-auth",onA); window.removeEventListener("focus",onA); window.removeEventListener("pageshow",onA); document.removeEventListener("visibilitychange",onA); clearInterval(iv)} }, []);
  const firstName = who.trim().split(/\s+/)[0] || "";
  return (<>
    {toast?<div role="status" aria-live="polite" style={{position:"fixed",top:76,right:16,zIndex:10000,background:"var(--im-teal,#0B4F4A)",color:"var(--im-btn-ink,#FFFDF8)",padding:"14px 18px",borderRadius:14,fontWeight:800,boxShadow:"var(--im-shadow-lift,0 12px 32px rgba(11,79,74,.35))",maxWidth:"min(90vw,380px)",lineHeight:1.4}}>✓ {toast}</div>:null}
    <button type="button" data-signin-topright="box" aria-haspopup="dialog"
      aria-label={who ? `Profile: ${who}` : "Sign in"} title={who || undefined}
      onClick={() => auth?.openAuth()}
      style={{ display: "inline-flex", alignItems: "center", gap: 7, minHeight: 44, padding: "9px 16px", borderRadius: 999, border: "1.5px solid var(--im-teal-line,#C5DDD9)", background: "var(--im-surface,#FFFDF8)", color: "var(--im-ink,#1C1A17)", font: "inherit", fontWeight: 700, fontSize: 14.5, boxShadow: "var(--im-shadow-card,0 2px 10px rgba(11,79,74,.14))", cursor: "pointer", maxWidth: "min(52vw, 240px)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flexShrink: 0 }}>
{avatar ? <img src={avatar} alt="" width={30} height={30} referrerPolicy="no-referrer" style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover", flexShrink:0, border: "2px solid var(--im-teal-line,#C5DDD9)", boxSizing: "border-box" }} /> : who ? <span aria-hidden style={{width:30,height:30,borderRadius:"50%",display:"grid",placeItems:"center",background:"var(--im-teal,#0F766E)",color:"var(--im-btn-ink,#FFFDF8)",fontSize:13,fontWeight:800,flexShrink:0}}>{who.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase()}</span> :       <span aria-hidden style={{width:30,height:30,borderRadius:"50%",display:"grid",placeItems:"center",background:"var(--im-teal-tint,#E8F3F1)",color:"var(--im-teal,#0F766E)",flexShrink:0}}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" /></svg></span>}
      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{who || (activeLang === "hi" ? "साइन इन" : "Sign in")}</span>{who ? <span aria-hidden style={{fontSize:11,opacity:.65,flexShrink:0}}>▾</span> : null}
    </button></>
  );
}

function FooterSignInTrigger({ activeLang }: { activeLang: "en" | "hi" }) {
  const auth = useAuth();
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
      <button
        type="button"
        data-optional-signin="true"
        onClick={() => auth?.openAuth()}
        style={{
          minHeight: 44,
          padding: "6px 14px",
          borderRadius: 999,
          border: "1px solid rgba(255,253,248,0.28)",
          background: "transparent",
          color: "#FFFDF8",
          font: "inherit",
          fontSize: 13.5,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {activeLang === "hi"
          ? "साइन इन (वैकल्पिक — Google सेटअप प्रतीक्षित)"
          : "Sign in (optional)"}
      </button>
    </div>
  );
}

export function SampleImagioPage({ live = false }: { live?: boolean }) {
  const router = useRouter();
  const prefersReduced = useHydratedReducedMotion();
  const activeLang = useSyncExternalStore(onLangChange, getLang, () => "en" as const);
  const { ref: readyRef, visible: readyVisible } = usePauseOffscreen<HTMLElement>();

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [isNarrowPhone, setIsNarrowPhone] = useState(false); const [barVanished, setBarVanished] = useState(false); useEffect(() => { let lastY = window.scrollY; const onScroll = () => { const y = window.scrollY; const phone = window.matchMedia('(max-width: 767px)').matches; const typing = document.activeElement instanceof HTMLInputElement; /* Phone: switches (search/language/theme/profile) always visible. Desktop: hide only scrolling down, return on scroll up. */ setBarVanished(!phone && !typing && y > 120 && y > lastY); lastY = y; }; onScroll(); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); }; }, []);
  const searchBoxRef = useRef<HTMLFormElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 640px)");
    const sync = () => setIsNarrowPhone(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const readyCarouselItems = useMemo<CircularCarouselItem[]>(
    () =>
      READY_ITEMS.map((item) => ({
        slug: item.slug,
        title: activeLang === "hi" ? item.t.hi : item.t.en,
        subtitle: activeLang === "hi" ? item.m.hi : item.m.en,
        alt: activeLang === "hi" ? item.t.hi : item.t.en,
        node: (
          <div className="im-cc-card" data-ready-card={item.kind}>
            <span className="im-cc-pill" aria-hidden="true">
              <Check size={10} strokeWidth={2.6} />
              <span>{activeLang === "hi" ? site.home.previewReady.hi : site.home.previewReady.en}</span>
            </span>
            <div className="im-cc-art">
              <HomeOutputArt kind={item.kind} />
            </div>
            <div className="im-cc-copy">
              <strong>{activeLang === "hi" ? item.t.hi : item.t.en}</strong>
              <span>{activeLang === "hi" ? item.m.hi : item.m.en}</span>
            </div>
          </div>
        ),
      })),
    [activeLang],
  );

  const searchResults = useMemo(() => searchToolsByIntent(query, 6), [query]);
  const hasQuery = query.trim().length > 0;
  const showDropdown = searchOpen && hasQuery;

  useEffect(() => {
    if (!showDropdown) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!searchBoxRef.current?.contains(e.target as Node)) {
        setSearchOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [showDropdown]);

  const navigateToResult = (slug: string) => {
    setSearchOpen(false);
    setActiveIndex(-1);
    router.push(`/tools/${slug}/`);
  };

  return (
    <AuthProvider>
      <div className="im-page" id="top">
        <a className="im-skip" href="#im-main">
          <span className="en-only">{site.home.skipLink.en}</span>
          <span className="hi-only">{site.home.skipLink.hi}</span>
        </a>

        {live ? (
          <noscript>
            <div className="im-preview-note">
              JavaScript is off in this browser, so the tools cannot run. Please enable JavaScript and reload. / JavaScript बंद है, इसलिए टूल नहीं चलेंगे — कृपया JavaScript चालू करके पेज दोबारा खोलें।
            </div>
          </noscript>
        ) : null}

        <div data-scroll-vanish-bar className={barVanished ? 'im-nav-outer bar-vanished' : 'im-nav-outer'} aria-hidden={barVanished || undefined}>
          <div className="im-wrap">
            <header className="im-nav">
              <Link
                href="/"
                prefetch={false}
                className="im-nav-brand"
                aria-label={site.home.brandAria.en}
              >
                <span className="im-nav-logo-wrap" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo-160.webp"
                    alt=""
                    width={34}
                    height={34}
                    className="im-nav-logo"
                  />
                </span>
                <span className="im-nav-brand-name">EduCafe Hub</span>
              </Link>
              <form
                ref={searchBoxRef}
                className="im-nav-search"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchResults.length > 0) {
                    const target = searchResults[activeIndex >= 0 ? activeIndex : 0];
                    if (target) navigateToResult(target.tool.slug);
                  } else if (hasQuery) {
                    setSearchOpen(true);
                  } else {
                    searchInputRef.current?.focus();
                  }
                }}
              >
                <div className="im-prompt-row">
                  <Search size={18} strokeWidth={1.9} aria-hidden="true" className="im-prompt-search-ic" />
                  <label htmlFor="imHeroSearch" className="im-sr-only">
                    {activeLang === "hi" ? site.home.searchLabel.hi : site.home.searchLabel.en}
                  </label>
                  <input
                    ref={searchInputRef}
                    id="imHeroSearch"
                    type="search"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={showDropdown}
                    aria-controls={listboxId}
                    aria-activedescendant={
                      showDropdown && activeIndex >= 0 && searchResults[activeIndex]
                        ? `${listboxId}-opt-${activeIndex}`
                        : undefined
                    }
                    autoComplete="off"
                    className="im-prompt-input"
                    value={query}
                    onFocus={() => {
                      if (hasQuery) setSearchOpen(true);
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuery(val);
                      setActiveIndex(-1);
                      setSearchOpen(val.trim().length > 0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        if (!hasQuery) return;
                        setSearchOpen(true);
                        if (searchResults.length > 0) {
                          setActiveIndex((prev) => (prev + 1) % searchResults.length);
                        }
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        if (!hasQuery) return;
                        setSearchOpen(true);
                        if (searchResults.length > 0) {
                          setActiveIndex((prev) => (prev <= 0 ? searchResults.length - 1 : prev - 1));
                        }
                      } else if (e.key === "Enter") {
                        if (searchResults.length > 0) {
                          e.preventDefault();
                          const target = searchResults[activeIndex >= 0 ? activeIndex : 0];
                          if (target) navigateToResult(target.tool.slug);
                        }
                      } else if (e.key === "Escape") {
                        if (showDropdown) {
                          e.preventDefault();
                          setSearchOpen(false);
                          setActiveIndex(-1);
                        }
                      }
                    }}
                    placeholder={
                      activeLang === "hi"
                        ? ED.promptPlaceholder.hi
                        : ED.promptPlaceholder.en
                    }
                  />
                  {hasQuery ? (
                    <button
                      type="button"
                      className="im-prompt-clear"
                      aria-label={activeLang === "hi" ? site.home.searchClear.hi : site.home.searchClear.en}
                      onClick={() => {
                        setQuery("");
                        setSearchOpen(false);
                        setActiveIndex(-1);
                        searchInputRef.current?.focus();
                      }}
                    >
                      <X size={16} strokeWidth={2} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                {showDropdown ? (
                  <div
                    id={listboxId}
                    role="listbox"
                    aria-label={activeLang === "hi" ? "मिलते-जुलते टूल" : "Matching tools"}
                    className="im-hero-dropdown"
                  >
                    {searchResults.length > 0 ? (
                      searchResults.map((res, idx) => {
                        const Icon = TOOL_ICONS[res.tool.slug] ?? Files;
                        const isActive = idx === activeIndex;
                        const name = activeLang === "hi" ? res.tool.nameHi : res.tool.nameEn;
                        const what = activeLang === "hi" ? res.meta.whatHi : res.meta.whatEn;
                        const spec =
                          activeLang === "hi"
                            ? (res.matchedHintHi ?? res.meta.specHi)
                            : (res.matchedHintEn ?? res.meta.specEn);
                        return (
                          <Link
                            key={res.tool.slug}
                            id={`${listboxId}-opt-${idx}`}
                            role="option"
                            aria-selected={isActive}
                            href={`/tools/${res.tool.slug}/`}
                            prefetch={false}
                            className={`im-hero-opt${isActive ? " is-active" : ""}`}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => setSearchOpen(false)}
                          >
                            <span className="im-hero-opt-ic" aria-hidden="true">
                              <Icon size={18} strokeWidth={1.85} />
                            </span>
                            <span className="im-hero-opt-body">
                              <span className="im-hero-opt-top">
                                <span className="im-hero-opt-name">{name}</span>
                                <ArrowUpRight className="im-hero-opt-arrow" size={15} strokeWidth={2} aria-hidden="true" />
                              </span>
                              <span className="im-hero-opt-what">{what}</span>
                              <span className="im-hero-opt-spec">{spec}</span>
                            </span>
                          </Link>
                        );
                      })
                    ) : (
                      <div className="im-hero-nomatch" role="status">
                        <p className="im-hero-nomatch-msg">
                          {activeLang === "hi"
                            ? "इस खोज से कोई सीधा टूल नहीं मिला। इनमें से कोई लोकप्रिय काम चुनें:"
                            : "No exact tool matched that search. Try one of these popular tasks:"}
                        </p>
                        <div className="im-hero-nomatch-chips">
                          {ED.promptChips.map((chip) => (
                            <Link
                              key={chip.slug}
                              href={`/tools/${chip.slug}/`}
                              prefetch={false}
                              className="im-chip"
                              onClick={() => setSearchOpen(false)}
                            >
                              {activeLang === "hi" ? chip.hi : chip.en}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
              </form>
              <div className="im-nav-right">
                <SampleLangToggle />
                <ThemeSwitcher activeLang={activeLang} />
                <TopSignInBox activeLang={activeLang} />
              </div>
            </header>
          </div>
        </div>

        <HomeMotionRoot>
          <main id="im-main" tabIndex={-1}>
            {/* HERO: Warm cream editorial, 5-card fanned arc with titles behind search box + chips */}
            <section className="im-hero" aria-labelledby="im-hero-h1">
              <div className="im-wrap">
                <div className="im-hero-fan-stage">
                  <HeroToolArc activeLang={activeLang} prefersReduced={Boolean(prefersReduced)} />

                  <div className="im-hero-chips">
                    {ED.promptChips.map((chip) => (
                      <Link key={chip.slug} href={`/tools/${chip.slug}/`} prefetch={false} className="im-chip">
                        <span className="en-only">{chip.en}</span>
                        <span className="hi-only">{chip.hi}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <motion.h1
                  id="im-hero-h1"
                  className="im-h1"
                  initial={prefersReduced ? false : { opacity: 0.92, transform: "translate3d(0, 12px, 0)" }}
                  animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
                  transition={{ duration: 0.5, delay: 0.04, ease: MOTION_EASE }}
                >
                  <span className="en-only">{site.home.heroTitle.en}</span>
                  <span className="hi-only">{site.home.heroTitle.hi}</span>
                </motion.h1>

                <motion.p
                  className="im-lead"
                  initial={prefersReduced ? false : { opacity: 0.92, transform: "translate3d(0, 8px, 0)" }}
                  animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
                  transition={{ duration: 0.46, delay: 0.08, ease: MOTION_EASE }}
                >
                  <span className="en-only">{ED.heroLead.en}</span>
                  <span className="hi-only">{ED.heroLead.hi}</span>
                </motion.p>

                <div className="v7-paths">
                  <Link href="/cyber-cafe/" prefetch={false} className="v7-btn primary">
                    <GraduationCap size={18} strokeWidth={2} aria-hidden="true" />
                    <span className="en-only">{site.home.schoolTitle.en}</span>
                    <span className="hi-only">{site.home.schoolTitle.hi}</span>
                    <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                  </Link>
                  <Link href="/cyber-cafe/" prefetch={false} className="v7-btn">
                    <span className="en-only">{site.home.cafeTitle.en}</span>
                    <span className="hi-only">{site.home.cafeTitle.hi}</span>
                    <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                  </Link>
                  <InstallAppButton activeLang={activeLang} />
                </div>
              </div>
            </section>

            {/* Ready outputs — React Bits CircularCarousel (cylinder/rise, 16 local SVG items); static grid fallback for phone/reduced-motion */}
            <section
              ref={readyRef}
              id="ready-outputs"
              className={`im-ready-band${readyVisible && !prefersReduced ? " is-running" : ""}`}
              aria-label={site.home.previewHeader.en}
            >
              <div className="im-wrap">
                <div className="im-ready-head">
                  <span className="im-ready-title">
                    <span className="en-only">{site.home.previewHeader.en}</span>
                    <span className="hi-only">{site.home.previewHeader.hi}</span>
                  </span>
                  <span className="im-ready-sub">
                    <span className="en-only">{site.home.previewBadge.en}</span>
                    <span className="hi-only">{site.home.previewBadge.hi}</span>
                  </span>
                </div>

                {!prefersReduced && !isNarrowPhone ? (
                  <div className="im-cc-wrap" data-ready-carousel="circular-carousel">
                    <CircularCarousel
                      items={readyCarouselItems}
                      preset="cylinder"
                      intro="rise"
                      cardWidth={240}
                      aspectRatio={1.08}
                      gap={22}
                      curve={0}
                      tilt={-6}
                      autoplay="drift"
                      speed={10}
                      draggable
                      pauseOnHover
                      focusOnClick={false}
                      depthFade={0.28}
                      fadeColor="var(--im-soft)"
                      innerShade={0.25}
                      cornerRadius={18}
                      captions
                      ariaLabel={activeLang === "hi" ? "तैयार आउटपुट कैरोसेल" : "Ready outputs carousel"}
                      onItemClick={(item) => {
                        if (item.slug) router.push(`/tools/${item.slug}/`);
                      }}
                    />
                  </div>
                ) : (
                  <div className="im-ready-grid" data-ready-grid="true">
                    {READY_ITEMS.map((item) => (
                      <Link
                        href={`/tools/${item.slug}/`}
                        prefetch={false}
                        className="im-ready-card"
                        data-ready-card={item.kind}
                        key={item.kind}
                      >
                        <span className="im-ready-pill" aria-hidden="true">
                          <Check size={11} strokeWidth={2.6} />
                          <span className="en-only">{site.home.previewReady.en}</span>
                          <span className="hi-only">{site.home.previewReady.hi}</span>
                        </span>
                        <div className="im-ready-art">
                          <HomeOutputArt kind={item.kind} />
                        </div>
                        <div className="im-ready-copy">
                          <strong>
                            <span className="en-only">{item.t.en}</span>
                            <span className="hi-only">{item.t.hi}</span>
                          </strong>
                          <span>
                            <span className="en-only">{item.m.en}</span>
                            <span className="hi-only">{item.m.hi}</span>
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* How it works — 3 visible cards */}
            <section className="im-section" aria-labelledby="im-how-h2">
              <div className="im-wrap">
                <SectionReveal3D tiltDeg={2} risePx={14}>
                  <div className="im-section-head">
                    <span className="im-eyebrow">
                      <span className="en-only">{ED.howEyebrow.en}</span>
                      <span className="hi-only">{ED.howEyebrow.hi}</span>
                    </span>
                    <h2 id="im-how-h2" className="im-h2">
                      <span className="en-only">{ED.howTitle.en}</span>
                      <span className="hi-only">{ED.howTitle.hi}</span>
                    </h2>
                    <p>
                      <span className="en-only">{ED.howSub.en}</span>
                      <span className="hi-only">{ED.howSub.hi}</span>
                    </p>
                  </div>
                  <div className="im-steps-grid">
                    {ED.steps.map((step) => (
                      <div className="im-step-card" key={step.num}>
                        <span className="im-step-num">{step.num}</span>
                        <h3 className="im-h3">
                          <span className="en-only">{step.title.en}</span>
                          <span className="hi-only">{step.title.hi}</span>
                        </h3>
                        <p>
                          <span className="en-only">{step.desc.en}</span>
                          <span className="hi-only">{step.desc.hi}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </SectionReveal3D>
              </div>
            </section>

            {/* Statement Band */}
            <section className="im-statement" aria-label="Browser-first statement">
              <div className="im-wrap">
                <p className="im-statement-text">
                  {ED.statementWords.map((w, idx) => (
                    <motion.span
                      key={idx}
                      className={`im-statement-word${w.hl ? " is-hl" : ""}`}
                      initial={prefersReduced ? false : { opacity: 0.45, transform: "translate3d(0, 5px, 0)" }}
                      whileInView={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.36, delay: idx * 0.025, ease: MOTION_EASE }}
                    >
                      <span className="en-only">{w.en}</span>
                      <span className="hi-only">{w.hi}</span>
                    </motion.span>
                  ))}
                </p>
              </div>
            </section>

            {/* FAQ — visible rounded cards */}
            <section className="im-section" aria-labelledby="im-faq-h2">
              <div className="im-wrap">
                <div className="im-section-head">
                  <h2 id="im-faq-h2" className="im-h2">
                    <span className="en-only">{site.faq.title.en}</span>
                    <span className="hi-only">{site.faq.title.hi}</span>
                  </h2>
                  <p>
                    <span className="en-only">{site.home.faqSubtitle.en}</span>
                    <span className="hi-only">{site.home.faqSubtitle.hi}</span>
                  </p>
                </div>

                <div className="im-faq-list">
                  {site.faq.items.map((it, i) => {
                    const isOpen = openFaq === i;
                    return (
                      <div className={`im-faq-item${isOpen ? " is-open" : ""}`} key={i}>
                        <button
                          type="button"
                          id={`im-faq-btn-${i}`}
                          className="im-faq-btn"
                          aria-expanded={isOpen}
                          aria-controls={`im-faq-panel-${i}`}
                          onClick={() => setOpenFaq(isOpen ? null : i)}
                        >
                          <span>
                            <span className="en-only">{it.q.en}</span>
                            <span className="hi-only">{it.q.hi}</span>
                          </span>
                          <ChevronDown className="im-faq-chev" size={18} strokeWidth={2} aria-hidden="true" />
                        </button>
                        <div
                          id={`im-faq-panel-${i}`}
                          role="region"
                          aria-labelledby={`im-faq-btn-${i}`}
                          aria-hidden={!isOpen}
                          className="im-faq-collapse"
                        >
                          <div className="im-faq-collapse-inner">
                            <p className="im-faq-answer">
                              <span className="en-only">{it.a.en}</span>
                              <span className="hi-only">{it.a.hi}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Compact Trust / Features Strip */}
            <section className="im-trust-strip" aria-label={activeLang === "hi" ? "मुख्य सुविधाएँ" : "Key features"}>
              <div className="im-wrap">
                <ul className="im-trust-strip-list">
                  {TRUST_STRIP_ITEMS.map(({ id, Icon, en, hi }) => (
                    <li key={id} className="im-trust-strip-item">
                      <Icon size={15} strokeWidth={2} aria-hidden="true" />
                      <span className="en-only">{en}</span>
                      <span className="hi-only">{hi}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Quiet tool-name ticker right above Footer */}
            <div className="im-ticker-wrap">
              <HomeTicker />
            </div>
          </main>
        </HomeMotionRoot>

        <div className="im-footer-shell">
          <div className="im-wrap">
            <FooterSignInTrigger activeLang={activeLang} />
            <Footer />
          </div>
        </div>
        {live ? (
          <div className="toast" id="toast" role="status" aria-live="polite">
            <span className="tick" aria-hidden="true">
              <Check size={14} strokeWidth={2.5} />
            </span>
            <span id="toastTxt" />
          </div>
        ) : null}
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
