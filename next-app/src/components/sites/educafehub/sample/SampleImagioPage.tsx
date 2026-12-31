"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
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
import { TOOLS, type Tool } from "@/data/tool-registry";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { AuthProvider } from "@/components/sites/educafehub/Hero";
import { Footer } from "@/components/sites/educafehub/Legal";
import {
  HomeMotionRoot,
  HomeStatCounter,
  MOTION_EASE,
  MagneticButton,
  SectionReveal3D,
  TiltSurface3D,
  useHydratedReducedMotion,
  usePauseOffscreen,
  useVelocityTilt,
} from "@/components/sites/educafehub/HomeMotion";
import { HomeReelControls } from "@/components/sites/educafehub/HomeReelControls";
import { HomeTicker } from "@/components/sites/educafehub/HomeTicker";
import { getLang, onLangChange, setLang } from "@/components/sites/educafehub/runtime/state";
import { HomeOutputArt, type OutputKind } from "@/components/sites/educafehub/HomeOutputArt";

type GroupKey = "all" | "photo" | "docs" | "pdf" | "office";

const ED = site.home.editorial;

const GROUP_SLUGS: Record<Exclude<GroupKey, "all">, string[]> = {
  photo: [
    "passport-photo",
    "exact-kb-photo",
    "signature-maker",
    "photo-signature-joiner",
    "image-compressor",
  ],
  docs: [
    "document-scan-text-size",
    "document-scanner",
    "document-auto-crop",
    "photo-to-text",
  ],
  pdf: ["image-to-pdf", "pdf-compress", "file-converter", "file-tools"],
  office: ["receipt-bill-maker", "marks-percentage-calculator"],
};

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

const FEATURE_ICONS: Record<string, LucideIcon> = {
  tools15: Layers,
  bilingual: Globe,
  privacy: HardDrive,
  exact: SlidersHorizontal,
  scan: ScanLine,
  erp: GraduationCap,
};

const SEARCH_ALIASES: Record<string, string> = {
  "passport-photo": "passport 35x45 sheet print bulk class student photo पासपोर्ट बल्क कक्षा",
  "exact-kb-photo": "exact kb 20kb 50kb 100kb mb resize size form ssc upsc bulk 200 बल्क ठीक रीसाइज़",
  "signature-maker": "signature sign 300x120 400x160 clean white हस्ताक्षर सिग्नेचर साइन",
  "photo-signature-joiner": "join merge combine photo signature exam form जोड़ना हस्ताक्षर सिग्नेचर",
  "image-compressor": "compress reduce whatsapp email jpg png छोटा कंप्रेस",
  "document-scan-text-size": "aadhaar pan scan ocr crop kb front back card आधार पैन स्कैन कार्ड",
  "document-scanner": "scanner bw grey colour a4 print pdf jpg स्कैनर स्कैन",
  "document-auto-crop": "crop straighten corners aadhaar pan marksheet certificate आधार पैन मार्कशीट अंकपत्र क्रॉप",
  "photo-to-text": "ocr text extract read hindi english txt टेक्स्ट OCR",
  "image-to-pdf": "jpg png photo pdf merge order marksheet certificate मार्कशीट अंकपत्र आधार",
  "pdf-compress": "pdf compress shrink 200kb 500kb reduce size छोटा कंप्रेस",
  "file-converter": "convert jpg png webp format कन्वर्टर बदलें",
  "file-tools": "split merge pdf rotate resize flip text word count बाँटें जोड़ें",
  "receipt-bill-maker": "receipt bill fee school cafe invoice png रसीद बिल फ़ीस",
  "marks-percentage-calculator": "marks percentage cgpa grade division cbse result marksheet अंक प्रतिशत रिज़ल्ट मार्कशीट",
};

const TOOL_NOTES = site.home.toolNotes as Partial<Record<string, { en: string; hi: string }>>;

const FAN_CARDS: {
  kind: OutputKind;
  slug: string;
  cls: string;
  rotate: number;
  title: { en: string; hi: string };
  meta: { en: string; hi: string };
}[] = [
  {
    kind: "receipt",
    slug: "receipt-bill-maker",
    cls: "im-fan-c0",
    rotate: -11,
    title: ED.receiptTitle,
    meta: ED.receiptMeta,
  },
  {
    kind: "passport",
    slug: "passport-photo",
    cls: "im-fan-c1",
    rotate: -5.5,
    title: site.home.previewPassportTitle,
    meta: site.home.previewPassportMeta,
  },
  {
    kind: "kb",
    slug: "exact-kb-photo",
    cls: "im-fan-c2",
    rotate: 0,
    title: site.home.previewKbTitle,
    meta: site.home.previewKbMeta,
  },
  {
    kind: "signature",
    slug: "signature-maker",
    cls: "im-fan-c3",
    rotate: 5.5,
    title: site.home.previewSignTitle,
    meta: site.home.previewSignMeta,
  },
  {
    kind: "pdf",
    slug: "image-to-pdf",
    cls: "im-fan-c4",
    rotate: 11,
    title: site.home.previewPdfTitle,
    meta: site.home.previewPdfMeta,
  },
];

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

function SampleToolCard({ tool, index }: { tool: Tool; index: number }) {
  const prefersReduced = useHydratedReducedMotion();
  const { ref, canTilt, transform, onPointerMove, onPointerLeave } = useVelocityTilt({
    maxRotate: 2.5,
    velocityBoost: 1.2,
    liftPx: 2,
  });
  const [navigating, setNavigating] = useState(false);
  const Icon = TOOL_ICONS[tool.slug] ?? FolderCog;
  const note = TOOL_NOTES[tool.slug];

  return (
    <motion.li
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0.92, transform: "translate3d(0, 10px, 0)" }}
      whileInView={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
      exit={prefersReduced ? undefined : { opacity: 0, transform: "scale(0.96)", transition: { duration: 0.14 } }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.34, delay: Math.min(index, 6) * 0.025, ease: MOTION_EASE }}
    >
      <div
        ref={ref}
        style={{ perspective: "900px", height: "100%" }}
        onPointerMove={canTilt ? onPointerMove : undefined}
        onPointerLeave={canTilt ? onPointerLeave : undefined}
      >
        <motion.div style={{ transform: canTilt ? transform : undefined, height: "100%" }}>
          <Link
            href={`/tools/${tool.slug}/`}
            prefetch={false}
            className="im-tool-card"
            onClick={() => setNavigating(true)}
          >
            {navigating && !prefersReduced ? (
              <span className="im-tool-progress-track" aria-hidden="true">
                <motion.span
                  className="im-tool-progress"
                  initial={{ transform: "scaleX(0)" }}
                  animate={{ transform: "scaleX(0.9)" }}
                  transition={{ duration: 0.5, ease: MOTION_EASE }}
                />
              </span>
            ) : null}
            <span className="im-tool-ic" aria-hidden="true">
              <Icon size={18} strokeWidth={1.85} />
            </span>
            <span className="im-tool-body">
              <span className="im-tool-top">
                <span className="im-tool-name">
                  <span className="en-only">{tool.nameEn}</span>
                  <span className="hi-only">{tool.nameHi}</span>
                </span>
                <ArrowUpRight className="im-tool-arrow" size={15} strokeWidth={2} aria-hidden="true" />
              </span>
              {note ? (
                <span className="im-tool-desc">
                  <span className="en-only">{note.en}</span>
                  <span className="hi-only">{note.hi}</span>
                </span>
              ) : null}
            </span>
          </Link>
        </motion.div>
      </div>
    </motion.li>
  );
}

export function SampleImagioPage({ live = false }: { live?: boolean }) {
  const prefersReduced = useHydratedReducedMotion();
  const activeLang = useSyncExternalStore(onLangChange, getLang, () => "en" as const);
  const { ref: readyRef, visible: readyVisible } = usePauseOffscreen<HTMLElement>();
  const {
    ref: fanRef,
    canTilt: fanTilt,
    transform: fanTransform,
    onPointerMove: onFanMove,
    onPointerLeave: onFanLeave,
  } = useVelocityTilt({ maxRotate: 2.2, velocityBoost: 0.9, liftPx: 2 });

  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<GroupKey>("all");
  const [hadQuery, setHadQuery] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const toolsRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/) : [];
    const allowed = activeGroup === "all" ? null : new Set(GROUP_SLUGS[activeGroup]);
    return TOOLS.filter((tool) => {
      if (allowed && !allowed.has(tool.slug)) return false;
      if (!tokens.length) return true;
      const note = TOOL_NOTES[tool.slug];
      const hay = [
        tool.nameEn,
        tool.nameHi,
        tool.titleEn,
        tool.titleHi,
        tool.descriptionEn,
        tool.descriptionHi,
        note?.en ?? "",
        note?.hi ?? "",
        SEARCH_ALIASES[tool.slug] ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [query, activeGroup]);

  const jumpToTools = (preset?: string) => {
    if (preset !== undefined) {
      setHadQuery(true);
      setQuery(preset);
    }
    toolsRef.current?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    setTimeout(() => searchInputRef.current?.focus({ preventScroll: true }), 260);
  };

  const resetAll = () => {
    setQuery("");
    setActiveGroup("all");
  };

  const groupKeys: GroupKey[] = ["all", "photo", "docs", "pdf", "office"];
  const hasFilter = Boolean(query.trim()) || activeGroup !== "all";
  const matchCount = filteredTools.length;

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
                  <a href="#im-tools" className="im-btn-primary">
                    <span className="en-only">{ED.navCta.en}</span>
                    <span className="hi-only">{ED.navCta.hi}</span>
                  </a>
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
                <motion.div
                  className="im-eyebrow"
                  initial={prefersReduced ? false : { opacity: 0.9, transform: "translate3d(0, 6px, 0)" }}
                  animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
                  transition={{ duration: 0.38, ease: MOTION_EASE }}
                >
                  <span className="im-eyebrow-dot" aria-hidden="true" />
                  <span className="en-only">{ED.eyebrow.en}</span>
                  <span className="hi-only">{ED.eyebrow.hi}</span>
                </motion.div>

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

                <div
                  ref={fanRef}
                  className="im-hero-fan-stage"
                  onPointerMove={fanTilt ? onFanMove : undefined}
                  onPointerLeave={fanTilt ? onFanLeave : undefined}
                >
                  <motion.div
                    className="im-fan-arc"
                    style={{ transform: fanTilt ? fanTransform : undefined, transformStyle: "preserve-3d" }}
                  >
                    {FAN_CARDS.map((card, i) => (
                      <motion.div
                        key={card.kind}
                        className={`im-fan-card-wrap ${card.cls}`}
                        initial={
                          prefersReduced
                            ? false
                            : {
                                opacity: 0.9,
                                transform: `translate3d(0, 18px, -14px) rotate(${card.rotate * 0.45}deg) scale(0.95)`,
                              }
                        }
                        animate={
                          prefersReduced
                            ? { transform: `rotate(${card.rotate}deg)` }
                            : {
                                opacity: 1,
                                transform: `translate3d(0, 0, 0) rotate(${card.rotate}deg) scale(1)`,
                              }
                        }
                        transition={{ duration: 0.56, delay: 0.1 + i * 0.05, ease: MOTION_EASE }}
                      >
                        <Link
                          href={`/tools/${card.slug}/`}
                          prefetch={false}
                          className="im-fan-card"
                          tabIndex={0}
                        >
                          <HomeOutputArt kind={card.kind} />
                          <span className="im-fan-card-meta">
                            <strong>
                              <span className="en-only">{card.title.en}</span>
                              <span className="hi-only">{card.title.hi}</span>
                            </strong>
                            <span>
                              <span className="en-only">{card.meta.en}</span>
                              <span className="hi-only">{card.meta.hi}</span>
                            </span>
                          </span>
                        </Link>
                      </motion.div>
                    ))}
                  </motion.div>

                  <form
                    className="im-prompt-box"
                    onSubmit={(e) => {
                      e.preventDefault();
                      jumpToTools();
                    }}
                  >
                    <div className="im-prompt-row">
                      <Search size={18} strokeWidth={1.9} aria-hidden="true" className="im-prompt-search-ic" />
                      <label htmlFor="imHeroSearch" className="im-sr-only">
                        {site.home.searchLabel.en}
                      </label>
                      <input
                        id="imHeroSearch"
                        type="search"
                        className="im-prompt-input"
                        value={query}
                        onChange={(e) => {
                          if (e.target.value.trim()) setHadQuery(true);
                          setQuery(e.target.value);
                        }}
                        placeholder={
                          activeLang === "hi"
                            ? ED.promptPlaceholder.hi
                            : ED.promptPlaceholder.en
                        }
                      />
                    </div>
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
                          <span className="en-only">{ED.promptCta.en}</span>
                          <span className="hi-only">{ED.promptCta.hi}</span>
                          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </MagneticButton>
                    </div>
                  </form>
                </div>

                <div className="im-hero-paths">
                  <Link href="/school-erp/" prefetch={false} className="im-path-link">
                    <GraduationCap size={16} strokeWidth={1.9} aria-hidden="true" />
                    <span className="en-only">{ED.heroSchoolLink.en}</span>
                    <span className="hi-only">{ED.heroSchoolLink.hi}</span>
                    <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                  </Link>
                  <Link href="/cyber-cafe/" prefetch={false} className="im-path-link">
                    <span className="en-only">{ED.heroCafeLink.en}</span>
                    <span className="hi-only">{ED.heroCafeLink.hi}</span>
                    <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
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

            {/* Bento Core Features — 6 visible factual cards */}
            <section className="im-section im-section-tight-top" aria-labelledby="im-feat-h2">
              <div className="im-wrap">
                <SectionReveal3D tiltDeg={2} risePx={14}>
                  <div className="im-section-head">
                    <span className="im-eyebrow">
                      <span className="en-only">{ED.featuresEyebrow.en}</span>
                      <span className="hi-only">{ED.featuresEyebrow.hi}</span>
                    </span>
                    <h2 id="im-feat-h2" className="im-h2">
                      <span className="en-only">{ED.featuresTitle.en}</span>
                      <span className="hi-only">{ED.featuresTitle.hi}</span>
                    </h2>
                    <p>
                      <span className="en-only">{ED.featuresSub.en}</span>
                      <span className="hi-only">{ED.featuresSub.hi}</span>
                    </p>
                  </div>
                  <div className="im-bento-grid">
                    {ED.features.map((feat) => {
                      const Icon = FEATURE_ICONS[feat.id] ?? Layers;
                      return (
                        <div
                          className={`im-bento-card${feat.span === "wide" ? " is-wide" : ""}${feat.id === "erp" ? " is-full" : ""}`}
                          key={feat.id}
                        >
                          <span className="im-bento-ic" aria-hidden="true">
                            <Icon size={20} strokeWidth={1.85} />
                          </span>
                          <div className="im-bento-copy">
                            <h3 className="im-h3">
                              <span className="en-only">{feat.title.en}</span>
                              <span className="hi-only">{feat.title.hi}</span>
                            </h3>
                            <p>
                              <span className="en-only">{feat.desc.en}</span>
                              <span className="hi-only">{feat.desc.hi}</span>
                            </p>
                          </div>
                          {feat.id === "erp" ? (
                            <Link href="/school-erp/" prefetch={false} className="im-btn-primary im-bento-cta">
                              <span className="en-only">{ED.heroSchoolLink.en}</span>
                              <span className="hi-only">{ED.heroSchoolLink.hi}</span>
                              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                            </Link>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </SectionReveal3D>
              </div>
            </section>

            {/* Statement Band + Factual 15 / 2 / 0 stat cards */}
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
                <div className="im-stats-row">
                  <HomeStatCounter
                    target={TOOLS.length}
                    labelEn={site.home.statToolsLabel.en}
                    labelHi={site.home.statToolsLabel.hi}
                    metaEn={site.home.statToolsMeta.en}
                    metaHi={site.home.statToolsMeta.hi}
                    delay={0}
                  />
                  <HomeStatCounter
                    target={2}
                    labelEn={site.home.statLangsLabel.en}
                    labelHi={site.home.statLangsLabel.hi}
                    metaEn={site.home.statLangsMeta.en}
                    metaHi={site.home.statLangsMeta.hi}
                    delay={0.08}
                  />
                  <HomeStatCounter
                    target={0}
                    labelEn={site.home.statUploadsLabel.en}
                    labelHi={site.home.statUploadsLabel.hi}
                    metaEn={site.home.statUploadsMeta.en}
                    metaHi={site.home.statUploadsMeta.hi}
                    delay={0.16}
                  />
                </div>
              </div>
            </section>

            {/* Solutions — School (01 deep teal) + Cyber Cafe (02 crisp card) */}
            <section className="im-section" aria-labelledby="im-sol-h2">
              <div className="im-wrap">
                <SectionReveal3D tiltDeg={2} risePx={14}>
                  <div className="im-section-head">
                    <span className="im-eyebrow">
                      <span className="en-only">{ED.solutionsEyebrow.en}</span>
                      <span className="hi-only">{ED.solutionsEyebrow.hi}</span>
                    </span>
                    <h2 id="im-sol-h2" className="im-h2">
                      <span className="en-only">{ED.solutionsTitle.en}</span>
                      <span className="hi-only">{ED.solutionsTitle.hi}</span>
                    </h2>
                    <p>
                      <span className="en-only">{ED.solutionsSub.en}</span>
                      <span className="hi-only">{ED.solutionsSub.hi}</span>
                    </p>
                  </div>

                  <div className="im-solutions-list">
                    <TiltSurface3D maxRotate={2} velocityBoost={1} perspective={1100} liftPx={2}>
                      <Link href="/school-erp/" prefetch={false} className="im-solution-row is-dark">
                        <span className="im-sol-num">01</span>
                        <div className="im-sol-body">
                          <h3 className="im-h3">
                            <span className="en-only">{site.home.schoolTitle.en}</span>
                            <span className="hi-only">{site.home.schoolTitle.hi}</span>
                          </h3>
                          <p>
                            <span className="en-only">{ED.schoolRowMeta.en}</span>
                            <span className="hi-only">{ED.schoolRowMeta.hi}</span>
                          </p>
                        </div>
                        <MagneticButton strength={4}>
                          <span className="im-btn-primary im-btn-sol">
                            <span className="en-only">{site.home.schoolCta.en}</span>
                            <span className="hi-only">{site.home.schoolCta.hi}</span>
                            <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                          </span>
                        </MagneticButton>
                      </Link>
                    </TiltSurface3D>

                    <TiltSurface3D maxRotate={2} velocityBoost={1} perspective={1100} liftPx={2}>
                      <Link href="/cyber-cafe/" prefetch={false} className="im-solution-row">
                        <span className="im-sol-num">02</span>
                        <div className="im-sol-body">
                          <h3 className="im-h3">
                            <span className="en-only">{site.home.cafeTitle.en}</span>
                            <span className="hi-only">{site.home.cafeTitle.hi}</span>
                          </h3>
                          <p>
                            <span className="en-only">{ED.cafeRowMeta.en}</span>
                            <span className="hi-only">{ED.cafeRowMeta.hi}</span>
                          </p>
                        </div>
                        <MagneticButton strength={4}>
                          <span className="im-btn-secondary">
                            <span className="en-only">{site.home.cafeCta.en}</span>
                            <span className="hi-only">{site.home.cafeCta.hi}</span>
                            <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                          </span>
                        </MagneticButton>
                      </Link>
                    </TiltSurface3D>
                  </div>
                </SectionReveal3D>
              </div>
            </section>

            {/* All 15 Tools Directory */}
            <section
              ref={toolsRef}
              id="im-tools"
              className="im-section im-section-tools"
              aria-labelledby="im-tools-h2"
            >
              <div className="im-wrap">
                <div className="im-tools-top">
                  <div>
                    <span className="im-eyebrow">
                      <span className="en-only">{ED.toolsEyebrow.en}</span>
                      <span className="hi-only">{ED.toolsEyebrow.hi}</span>
                    </span>
                    <h2 id="im-tools-h2" className="im-h2">
                      <span className="en-only">
                        {site.home.toolsTitle.en} ({TOOLS.length})
                      </span>
                      <span className="hi-only">
                        {site.home.toolsTitle.hi} ({TOOLS.length})
                      </span>
                    </h2>
                  </div>

                  <div className="im-search-col">
                    <label htmlFor="imToolSearch" className="im-search-label">
                      <span className="en-only">{site.home.searchLabel.en}</span>
                      <span className="hi-only">{site.home.searchLabel.hi}</span>
                    </label>
                    <div className="im-search-wrap">
                      <span className="im-search-frame" aria-hidden="true" />
                      <Search className="im-search-ic" size={17} strokeWidth={1.9} aria-hidden="true" />
                      <input
                        ref={searchInputRef}
                        id="imToolSearch"
                        type="search"
                        className="im-search-input"
                        value={query}
                        onChange={(e) => {
                          if (e.target.value.trim()) setHadQuery(true);
                          setQuery(e.target.value);
                        }}
                        placeholder={
                          activeLang === "hi"
                            ? site.home.searchPlaceholder.hi
                            : site.home.searchPlaceholder.en
                        }
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        className="im-search-clear"
                        hidden={!query}
                        aria-label={site.home.searchClear.en}
                        onClick={() => {
                          setQuery("");
                          searchInputRef.current?.focus();
                        }}
                      >
                        <X size={15} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="im-tools-controls">
                  <div className="im-filters" role="group" aria-label={site.home.filterAria.en}>
                    {groupKeys.map((gKey) => {
                      const isActive = activeGroup === gKey;
                      const count = gKey === "all" ? TOOLS.length : GROUP_SLUGS[gKey].length;
                      const label = gKey === "all" ? site.home.filterAll : site.home.groups[gKey];
                      return (
                        <button
                          key={gKey}
                          type="button"
                          className="im-filter-pill"
                          aria-pressed={isActive}
                          style={{ borderRadius: 9999 }}
                          onClick={() => {
                            setHadQuery(true);
                            setActiveGroup(gKey);
                          }}
                        >
                          {isActive && !prefersReduced ? (
                            <motion.span
                              layoutId="im-filter-active"
                              className="im-filter-plate"
                              style={{ borderRadius: 9999 }}
                              transition={{ type: "spring", stiffness: 460, damping: 36 }}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="im-filter-inner">
                            <span className="en-only">{label.en}</span>
                            <span className="hi-only">{label.hi}</span>
                            <span className="im-filter-n">{count}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <HomeReelControls onReset={resetAll} />
                </div>

                <div aria-live="polite" className="im-sr-only">
                  {hasFilter ? (
                    matchCount === 1 ? (
                      <>
                        <span className="en-only">{site.home.matchOne.en}</span>
                        <span className="hi-only">{site.home.matchOne.hi}</span>
                      </>
                    ) : (
                      <>
                        <span className="en-only">
                          {site.home.matchMany.en.replace("{n}", String(matchCount))}
                        </span>
                        <span className="hi-only">
                          {site.home.matchMany.hi.replace("{n}", String(matchCount))}
                        </span>
                      </>
                    )
                  ) : hadQuery ? (
                    <>
                      <span className="en-only">{site.home.matchReset.en}</span>
                      <span className="hi-only">{site.home.matchReset.hi}</span>
                    </>
                  ) : null}
                </div>

                {matchCount === 0 ? (
                  <div className="im-empty-card">
                    <p>
                      <span className="en-only">{site.home.noMatch.en}</span>
                      <span className="hi-only">{site.home.noMatch.hi}</span>
                    </p>
                    <button type="button" className="im-btn-secondary" onClick={resetAll}>
                      <span className="en-only">{site.home.searchClear.en}</span>
                      <span className="hi-only">{site.home.searchClear.hi}</span>
                    </button>
                  </div>
                ) : (
                  <ul className="im-tool-grid">
                    <AnimatePresence mode="popLayout">
                      {filteredTools.map((tool, i) => (
                        <SampleToolCard key={tool.slug} tool={tool} index={i} />
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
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
