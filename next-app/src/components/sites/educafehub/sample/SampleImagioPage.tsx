"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Camera,
  Check,
  ChevronDown,
  Crop,
  FileArchive,
  FileImage,
  FilePlus2,
  FolderCog,
  Globe,
  GraduationCap,
  Grid2x2,
  HardDrive,
  IdCard,
  ImageDown,
  Layers,
  Maximize2,
  PenLine,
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
import { AuthProvider } from "@/components/sites/educafehub/Hero";
import { Footer } from "@/components/sites/educafehub/Legal";
import {
  HomeMotionRoot,
  MOTION_EASE,
  MagneticButton,
  SectionReveal3D,
  useHydratedReducedMotion,
  usePauseOffscreen,
} from "@/components/sites/educafehub/HomeMotion";
import { HomeTicker } from "@/components/sites/educafehub/HomeTicker";
import { getLang, onLangChange, setLang } from "@/components/sites/educafehub/runtime/state";
import { HomeOutputArt, type OutputKind } from "@/components/sites/educafehub/HomeOutputArt";

const ED = site.home.editorial;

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

const TRUST_STRIP_ITEMS: { id: string; Icon: LucideIcon; en: string; hi: string }[] = [
  { id: "tools15", Icon: Layers, en: "15 in-browser tools", hi: "15 इन-ब्राउज़र टूल" },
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
  "image-compressor": "🖼\uFE0F",
  "file-converter": "🔄",
  "file-tools": "🗂\uFE0F",
  "receipt-bill-maker": "🧾",
  "marks-percentage-calculator": "💯",
  "document-auto-crop": "📐",
  "photo-to-text": "🔤",
  "document-scanner": "📠",
  "document-scan-text-size": "🪪",
};

const ARC_TOOL_SUBS: Record<string, { en: string; hi: string }> = {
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

  useEffect(() => {
    const arc = arcRef.current;
    if (!arc) return;

    const BASE = 0.26;
    const total = TOOLS.length;

    const applyLayout = (forceCount = false) => {
      const offset = offsetRef.current;
      const R = Math.max(170, Math.min(560, arc.clientWidth * 0.47));
      for (let i = 0; i < total; i++) {
        const w = cardRefs.current[i];
        if (!w) continue;
        let d = (((i - offset) % total) + total) % total;
        if (d > total / 2) d -= total;
        const ang = d * 0.42;
        const x = Math.sin(ang) * R;
        const y = (1 - Math.cos(ang)) * 135;
        const ad = Math.abs(d);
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
          countRef.current.textContent =
            activeLang === "hi"
              ? `टूल ${centre + 1} / ${total} — ${tool.nameHi}  ·  अपने-आप घूम रहा है  ·  अगले के लिए स्पिन क्षेत्र पर क्लिक करें  ·  घुमाने के लिए माउस व्हील चलाएँ`
              : `Tool ${centre + 1} / ${total} — ${tool.nameEn}  ·  auto-rotating  ·  click spin area for next  ·  mouse wheel to rotate`;
        }
      }
    };

    applyLayout(true);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (prefersReduced) {
        offsetRef.current += e.deltaY > 0 ? 1 : -1;
        applyLayout(true);
        return;
      }
      velocityRef.current = Math.max(-2.2, Math.min(2.2, velocityRef.current + e.deltaY * 0.004));
    };

    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest("a")) return;
      if (prefersReduced) {
        offsetRef.current += 1;
        applyLayout(true);
        return;
      }
      velocityRef.current = Math.min(2.2, velocityRef.current + 1.1);
    };

    const onResize = () => applyLayout(false);

    arc.addEventListener("wheel", onWheel, { passive: false });
    arc.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);

    if (prefersReduced) {
      return () => {
        arc.removeEventListener("wheel", onWheel);
        arc.removeEventListener("click", onClick);
        window.removeEventListener("resize", onResize);
      };
    }

    let rafId = 0;
    let lastT = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      velocityRef.current += (BASE - velocityRef.current) * Math.min(1, dt * 1.4);
      offsetRef.current += velocityRef.current * dt;
      applyLayout(false);
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      arc.removeEventListener("wheel", onWheel);
      arc.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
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
          const sub = ARC_TOOL_SUBS[tool.slug] ?? { en: tool.nameEn, hi: tool.nameHi };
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
                  <span className="v8-icon">{icon}</span>
                </span>
                <span className="v8-num">
                  <span className="en-only">Tool {i + 1} / {TOOLS.length}</span>
                  <span className="hi-only">टूल {i + 1} / {TOOLS.length}</span>
                </span>
                <span className="v8-title">
                  <span className="en-only">{tool.nameEn}</span>
                  <span className="hi-only">{tool.nameHi}</span>
                </span>
                <span className="v8-sub">
                  <span className="en-only">{sub.en}</span>
                  <span className="hi-only">{sub.hi}</span>
                </span>
              </Link>
            </div>
          );
        })}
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
  { kind: "pdf", slug: "image-to-pdf", t: site.home.previewPdfTitle, m: site.home.previewPdfMeta },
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

function SampleOriginMenu() {
  const prefersReduced = useHydratedReducedMotion();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      const items = Array.from(rootRef.current?.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]') ?? []);
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement as HTMLAnchorElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(idx <= 0 ? items.length : idx) - 1]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="im-menu-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="im-menu-btn"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <Grid2x2 size={15} strokeWidth={2} aria-hidden="true" />
        <span className="en-only">{site.home.quickMenuLabel.en}</span>
        <span className="hi-only">{site.home.quickMenuLabel.hi}</span>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="im-menu-panel"
            id={menuId}
            role="menu"
            className="im-menu-panel"
            style={{ transformOrigin: "top left" }}
            initial={prefersReduced ? false : { opacity: 0, transform: "scale(0.92) translate3d(0, -6px, 0)" }}
            animate={prefersReduced ? undefined : { opacity: 1, transform: "scale(1) translate3d(0, 0, 0)" }}
            exit={
              prefersReduced
                ? undefined
                : { opacity: 0, transform: "scale(0.94) translate3d(0, -4px, 0)", transition: { duration: 0.12 } }
            }
            transition={{ duration: 0.18, ease: MOTION_EASE }}
          >
            <div className="im-menu-head">
              <span className="im-menu-title">
                <span className="en-only">{site.home.quickMenuTitle.en}</span>
                <span className="hi-only">{site.home.quickMenuTitle.hi}</span>
              </span>
              <button
                type="button"
                className="im-menu-close"
                aria-label={site.home.quickMenuClose.en}
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
            <ul className="im-menu-list" role="none">
              {TOOLS.map((tool) => (
                <li key={tool.slug} role="none">
                  <Link
                    role="menuitem"
                    href={`/tools/${tool.slug}/`}
                    prefetch={false}
                    className="im-menu-item"
                    onClick={() => setOpen(false)}
                  >
                    <span>
                      <span className="en-only">{tool.nameEn}</span>
                      <span className="hi-only">{tool.nameHi}</span>
                    </span>
                    <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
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
  const searchBoxRef = useRef<HTMLFormElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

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

        <div className="im-nav-outer">
          <div className="im-wrap">
            <header className="im-nav">
              <div className="im-nav-left">
                <SampleOriginMenu />
              </div>
              <Link
                href="/"
                prefetch={false}
                className="im-nav-brand"
                aria-label={site.home.brandAria.en}
              >
                <svg viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
                  <rect width="64" height="64" rx="14" fill="#0F766E" />
                  <path d="M23.5 15 Q32 6.5 40.5 15" fill="none" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
                  <path d="M27.8 18.6 Q32 14.2 36.2 18.6" fill="none" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
                  <circle cx="32" cy="22" r="2.6" fill="#F59E0B" />
                  <path d="M32 46.5 C28.5 43.2 22 41.6 16 42.4 V26.4 C22 25.4 28.5 27 32 30.4 Z" fill="#FFFDF8" />
                  <path d="M32 30.4 C35.5 27 42 25.4 48 26.4 V42.4 C42 41.6 35.5 43.2 32 46.5 Z" fill="#FFFDF8" />
                  <path d="M32 30.4 V46.5" stroke="#0B4F4A" strokeWidth="2.2" />
                </svg>
                <span className="im-nav-brand-name">EduCafe Hub</span>
              </Link>
              <div className="im-nav-right">
                <SampleLangToggle />
                <MagneticButton className="im-nav-cta-wrap" strength={3.5}>
                  <Link href="/cyber-cafe/" prefetch={false} className="im-btn-primary">
                    <span className="en-only">{ED.navCta.en}</span>
                    <span className="hi-only">{ED.navCta.hi}</span>
                  </Link>
                </MagneticButton>
              </div>
            </header>
          </div>
        </div>

        <HomeMotionRoot>
          <main id="im-main" tabIndex={-1}>
            {/* HERO: Warm cream editorial, 5-card fanned arc with titles behind search box + chips */}
            <section className="im-hero" aria-labelledby="im-hero-h1">
              <div className="im-wrap">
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

                <div className="im-hero-fan-stage">
                  <HeroToolArc activeLang={activeLang} prefersReduced={Boolean(prefersReduced)} />

                  <form
                    ref={searchBoxRef}
                    className="im-prompt-box"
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
                            const Icon = TOOL_ICONS[res.tool.slug] ?? FolderCog;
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

                    <div className="im-prompt-foot">
                      <div className="im-prompt-chips">
                        {ED.promptChips.map((chip) => (
                          <Link key={chip.slug} href={`/tools/${chip.slug}/`} prefetch={false} className="im-chip">
                            <span className="en-only">{chip.en}</span>
                            <span className="hi-only">{chip.hi}</span>
                          </Link>
                        ))}
                      </div>
                      <MagneticButton strength={4}>
                        <button type="submit" className="im-btn-primary">
                          <span className="en-only">
                            {searchResults.length > 0 ? "Open tool" : ED.promptCta.en}
                          </span>
                          <span className="hi-only">
                            {searchResults.length > 0 ? "टूल खोलें" : ED.promptCta.hi}
                          </span>
                          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </MagneticButton>
                    </div>
                  </form>
                </div>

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
                </div>
              </div>
            </section>

            {/* Horizontal Ready outputs — 4 crisp visible cards + Skeleton Handoff */}
            <section
              ref={readyRef}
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
                <div className="im-ready-grid">
                  <div className="im-ready-scan" aria-hidden="true" />
                  {READY_ITEMS.map((item, idx) => (
                    <Link
                      href={`/tools/${item.slug}/`}
                      prefetch={false}
                      className="im-ready-card"
                      key={item.kind}
                    >
                      {!prefersReduced ? (
                        <motion.div
                          className="im-skel"
                          aria-hidden="true"
                          initial={{ opacity: 0.9 }}
                          animate={{ opacity: 0 }}
                          transition={{ duration: 0.34, delay: 0.22 + idx * 0.08, ease: MOTION_EASE }}
                        >
                          <span className="im-skel-box" />
                          <span className="im-skel-line" />
                          <span className="im-skel-line is-short" />
                        </motion.div>
                      ) : null}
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
