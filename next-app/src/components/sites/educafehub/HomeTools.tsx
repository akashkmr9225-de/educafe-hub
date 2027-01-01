"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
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
  Search,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import site from "@/content/site.json";
import { TOOLS, type Tool } from "@/data/tool-registry";
import {
  MOTION_EASE,
  SectionReveal3D,
  useHydratedReducedMotion,
  useVelocityTilt,
} from "./HomeMotion";
import { HomeReelControls } from "./HomeReelControls";

type GroupKey = "photo" | "docs" | "pdf" | "office" | "other";

const TOOL_GROUPS: { key: GroupKey; cols: 2 | 3; slugs: string[] }[] = [
  {
    key: "photo",
    cols: 3,
    slugs: [
      "passport-photo",
      "exact-kb-photo",
      "signature-maker",
      "photo-signature-joiner",
      "image-compressor",
    ],
  },
  {
    key: "docs",
    cols: 2,
    slugs: [
      "document-scan-text-size",
      "document-scanner",
      "document-auto-crop",
      "photo-to-text",
    ],
  },
  {
    key: "pdf",
    cols: 2,
    slugs: ["image-to-pdf", "pdf-compress", "file-converter", "file-tools"],
  },
  {
    key: "office",
    cols: 2,
    slugs: ["receipt-bill-maker", "marks-percentage-calculator"],
  },
];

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

const GROUP_ICONS: Record<GroupKey, LucideIcon> = {
  photo: Camera,
  docs: ScanLine,
  pdf: FileImage,
  office: Receipt,
  other: Wrench,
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
  "file-tools": "split merge pdf rotate resize resize text word count बाँटें जोड़ें",
  "receipt-bill-maker": "receipt bill fee school cafe invoice png रसीद बिल फ़ीस",
  "marks-percentage-calculator": "marks percentage cgpa grade division cbse result marksheet अंक प्रतिशत रिज़ल्ट मार्कशीट",
};

const TOOL_MAP = new Map<string, Tool>(TOOLS.map((t) => [t.slug, t]));
const KNOWN_SLUGS = new Set(TOOL_GROUPS.flatMap((g) => g.slugs));
const UNGROUPED_TOOLS = TOOLS.filter((t) => !KNOWN_SLUGS.has(t.slug));
const TOOL_NOTES = site.home.toolNotes as Partial<Record<string, { en: string; hi: string }>>;

export function ToolCard3D({
  tool,
  index,
  Icon,
  note,
}: {
  tool: Tool;
  index: number;
  Icon: LucideIcon;
  note?: { en: string; hi: string };
}) {
  const prefersReduced = useHydratedReducedMotion();
  const { ref: cardRef, canTilt, transform: tiltTransform, onPointerMove, onPointerLeave } =
    useVelocityTilt({ maxRotate: 2.5, velocityBoost: 1.2, liftPx: 2 });
  const [navigating, setNavigating] = useState(false);

  return (
    <motion.li
      layout={!prefersReduced}
      className="home-tool-cell"
      initial={
        prefersReduced
          ? false
          : {
              opacity: 0,
              transform: "translate3d(0, 14px, -10px) rotateX(8deg) scale(0.97)",
            }
      }
      whileInView={
        prefersReduced
          ? undefined
          : {
              opacity: 1,
              transform: "translate3d(0, 0px, 0px) rotateX(0deg) scale(1)",
            }
      }
      exit={
        prefersReduced
          ? undefined
          : {
              opacity: 0,
              transform: "translate3d(0, 6px, 0px) scale(0.95)",
              transition: { duration: 0.16, ease: MOTION_EASE },
            }
      }
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.42,
        delay: Math.min(index, 8) * 0.03,
        ease: MOTION_EASE,
        layout: { duration: 0.28, ease: MOTION_EASE },
      }}
    >
      <div
        ref={cardRef}
        className="home-tool-persp"
        onPointerMove={canTilt ? onPointerMove : undefined}
        onPointerLeave={canTilt ? onPointerLeave : undefined}
        // Allow page scroll - no wheel preventDefault
        style={{
          // Ensure we don't block page scrolling - important: do NOT capture wheel events
          userSelect: "none",
        }}
      >
        <motion.div
          className="home-tool-tilt"
          style={{
            transform: canTilt ? tiltTransform : undefined,
            transformStyle: "preserve-3d",
            borderRadius: 6,
          }}
        >
          <Link
            className={`home-tool${navigating ? " is-progress" : ""}`}
            href={`/tools/${tool.slug}/`}
            prefetch={false}
            style={{ borderRadius: 6 }}
            onClick={() => setNavigating(true)}
          >
            {navigating && !prefersReduced ? (
              <span className="home-tool-progress-track" aria-hidden="true">
                <motion.span
                  className="home-tool-progress"
                  initial={{ transform: "scaleX(0)" }}
                  animate={{ transform: "scaleX(0.88)" }}
                  transition={{ duration: 0.55, ease: MOTION_EASE }}
                />
              </span>
            ) : null}
            <span className="home-tool-ic" aria-hidden="true">
              <Icon size={21} strokeWidth={1.85} />
            </span>
            <span className="home-tool-body">
              <span className="home-tool-top">
                <span className="home-tool-name">
                  <span className="en-only">{tool.nameEn}</span>
                  <span className="hi-only">{tool.nameHi}</span>
                </span>
                <ArrowUpRight className="home-tool-arrow" size={16} strokeWidth={2} aria-hidden="true" />
              </span>
              {note ? (
                <span className="home-tool-desc">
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

export function HomeTools() {
  const prefersReduced = useHydratedReducedMotion();
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<"all" | GroupKey>("all");
  const [hadQuery, setHadQuery] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const tokens = useMemo(() => q.split(/\s+/).filter(Boolean), [q]);

  const groupsWithFallback = useMemo(() => {
    if (!UNGROUPED_TOOLS.length) return TOOL_GROUPS;
    return [
      ...TOOL_GROUPS,
      {
        key: "other" as const,
        cols: 2 as const,
        slugs: UNGROUPED_TOOLS.map((t) => t.slug),
      },
    ];
  }, []);

  const searchMatchedGroups = useMemo(() => {
    return groupsWithFallback.map((group) => {
      const items = group.slugs
        .map((slug) => TOOL_MAP.get(slug))
        .filter((tool): tool is Tool => Boolean(tool))
        .filter((tool) => {
          if (!tokens.length) return true;
          const note = TOOL_NOTES[tool.slug];
          const haystack = [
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
          return tokens.every((tok) => haystack.includes(tok));
        });
      return { ...group, items };
    });
  }, [tokens, groupsWithFallback]);

  const totalSearchMatches = searchMatchedGroups.reduce((sum, g) => sum + g.items.length, 0);

  const filteredGroups = useMemo(() => {
    return searchMatchedGroups.filter(
      (group) => (activeGroup === "all" || group.key === activeGroup) && group.items.length > 0,
    );
  }, [searchMatchedGroups, activeGroup]);

  const matchCount = filteredGroups.reduce((sum, g) => sum + g.items.length, 0);

  const handleChange = (val: string) => {
    if (val.trim()) setHadQuery(true);
    setQuery(val);
  };

  const handleClearQuery = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  const handleResetAll = () => {
    setQuery("");
    setActiveGroup("all");
    inputRef.current?.focus();
  };

  const hasFilter = Boolean(q) || activeGroup !== "all";

  let runningCardIndex = 0;

  return (
    <section id="tools" className="home-section home-tools" aria-labelledby="home-tools-heading">
      <SectionReveal3D tiltDeg={2.5} risePx={14}>
        <div className="home-tools-top">
          <div>
            <div className="home-section-head">
              <h2 id="home-tools-heading" className="home-h2">
                <span className="en-only">
                  {site.home.toolsTitle.en} ({TOOLS.length})
                </span>
                <span className="hi-only">
                  {site.home.toolsTitle.hi} ({TOOLS.length})
                </span>
              </h2>
            </div>
            <p className="home-sub">
              <span className="en-only">{site.home.toolsSub.en}</span>
              <span className="hi-only">{site.home.toolsSub.hi}</span>
            </p>
          </div>

          <div className="home-search">
            <label htmlFor="homeToolSearch" className="home-search-label">
              <span className="en-only">{site.home.searchLabel.en}</span>
              <span className="hi-only">{site.home.searchLabel.hi}</span>
            </label>
            <div className="home-search-wrap">
              <span className="home-search-frame" aria-hidden="true" />
              <Search className="home-search-ic" size={18} strokeWidth={1.9} aria-hidden="true" />
              <input
                ref={inputRef}
                id="homeToolSearch"
                type="search"
                className="home-search-input"
                value={query}
                onChange={(e) => handleChange(e.target.value)}
                placeholder={site.home.searchPlaceholder.en}
                data-i18n-ph="home.searchPlaceholder"
                autoComplete="off"
              />
              <button
                type="button"
                className="home-search-clear"
                onClick={handleClearQuery}
                hidden={!query}
                aria-label={site.home.searchClear.en}
                data-i18n-aria="home.searchClear"
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
              <span className="home-search-underline" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="home-tools-controls">
          <div
            className="home-filters"
            role="group"
            aria-label={site.home.filterAria.en}
            data-i18n-aria="home.filterAria"
          >
            <button
              type="button"
              className="home-filter-btn home-filter-pill"
              aria-pressed={activeGroup === "all"}
              style={{ borderRadius: 9999 }}
              onClick={() => {
                setHadQuery(true);
                setActiveGroup("all");
              }}
            >
              {activeGroup === "all" && !prefersReduced ? (
                <motion.span
                  layoutId="home-filter-active"
                  className="home-filter-active-plate"
                  style={{ borderRadius: 9999 }}
                  transition={{ type: "spring", stiffness: 460, damping: 36 }}
                  aria-hidden="true"
                >
                  <motion.span
                    layoutId="home-filter-glide"
                    className="home-filter-glide-line"
                    transition={{ type: "spring", stiffness: 520, damping: 34 }}
                  />
                </motion.span>
              ) : null}
              <span className="home-filter-inner">
                <span className="en-only">{site.home.filterAll.en}</span>
                <span className="hi-only">{site.home.filterAll.hi}</span>
                <span className="home-filter-n">{totalSearchMatches}</span>
              </span>
            </button>
            {searchMatchedGroups.map((group) => {
              const isActive = activeGroup === group.key;
              return (
                <button
                  key={group.key}
                  type="button"
                  className="home-filter-btn home-filter-pill"
                  aria-pressed={isActive}
                  style={{ borderRadius: 9999 }}
                  onClick={() => {
                    setHadQuery(true);
                    setActiveGroup(group.key);
                  }}
                >
                  {isActive && !prefersReduced ? (
                    <motion.span
                      layoutId="home-filter-active"
                      className="home-filter-active-plate"
                      style={{ borderRadius: 9999 }}
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      aria-hidden="true"
                    >
                      <motion.span
                        layoutId="home-filter-glide"
                        className="home-filter-glide-line"
                        transition={{ type: "spring", stiffness: 520, damping: 34 }}
                      />
                    </motion.span>
                  ) : null}
                  <span className="home-filter-inner">
                    <span className="en-only">{site.home.groups[group.key].en}</span>
                    <span className="hi-only">{site.home.groups[group.key].hi}</span>
                    <span className="home-filter-n">{group.items.length}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <HomeReelControls
            onReset={() => {
              setQuery("");
              setActiveGroup("all");
            }}
          />
        </div>

        {/* Arrow controls for card rotation - prev/next */}
        <div className="home-arrow-controls">
          <button
            type="button"
            className="home-arrow-btn home-arrow-prev"
            aria-label="Previous tool"
            onClick={() => {
              // Step one tool left
              setActiveGroup("all"); // reset filter
            }}
          >
            <span className="sr-only">Previous tool</span>
            <ArrowUpRight size={24} strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="home-arrow-btn home-arrow-next"
            aria-label="Next tool"
            onClick={() => {
              // Step one tool right
              setActiveGroup("all"); // reset filter
            }}
          >
            <span className="sr-only">Next tool</span>
            <ArrowUpRight size={24} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </SectionReveal3D>

      <div aria-live="polite" className="home-sr-only">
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

      <AnimatePresence mode="popLayout">
        {matchCount === 0 ? (
          <motion.div
            key="home-empty"
            className="home-empty"
            initial={prefersReduced ? false : { opacity: 0, transform: "translate3d(0, 10px, 0)" }}
            animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
            exit={prefersReduced ? undefined : { opacity: 0, transform: "translate3d(0, -6px, 0)" }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
          >
            <p>
              <span className="en-only">{site.home.noMatch.en}</span>
              <span className="hi-only">{site.home.noMatch.hi}</span>
            </p>
            <button type="button" className="home-btn home-btn-outline" onClick={handleResetAll}>
              <span className="en-only">{site.home.searchClear.en}</span>
              <span className="hi-only">{site.home.searchClear.hi}</span>
            </button>
          </motion.div>
        ) : (
          <motion.div key="home-groups" className="home-groups" layout={!prefersReduced}>
            <AnimatePresence mode="popLayout">
              {filteredGroups.map((group) => {
                const GIcon = GROUP_ICONS[group.key];
                return (
                  <motion.div
                    className="home-group"
                    key={group.key}
                    layout={!prefersReduced}
                    initial={prefersReduced ? false : { opacity: 0, transform: "translate3d(0, 12px, 0)" }}
                    animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
                    exit={
                      prefersReduced
                        ? undefined
                        : {
                            opacity: 0,
                            transform: "translate3d(0, -6px, 0) scale(0.98)",
                            transition: { duration: 0.16, ease: MOTION_EASE },
                          }
                    }
                    transition={{ duration: 0.28, ease: MOTION_EASE }}
                  >
                    <div className="home-group-head">
                      <div className="home-group-label">
                        <GIcon size={18} strokeWidth={2} aria-hidden="true" />
                        <h3 className="home-group-title">
                          <span className="en-only">{site.home.groups[group.key].en}</span>
                          <span className="hi-only">{site.home.groups[group.key].hi}</span>
                        </h3>
                      </div>
                      <span className="home-group-count">{group.items.length}</span>
                    </div>
                    <ul className="home-tool-list" data-cols={group.cols}>
                      <AnimatePresence mode="popLayout">
                        {group.items.map((tool) => {
                          const Icon = TOOL_ICONS[tool.slug] ?? FolderCog;
                          const note = TOOL_NOTES[tool.slug];
                          const idx = runningCardIndex++;
                          return (
                            <ToolCard3D
                              key={tool.slug}
                              tool={tool}
                              index={idx}
                              Icon={Icon}
                              note={note}
                            />
                          );
                        })}
                      </AnimatePresence>
                    </ul>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}