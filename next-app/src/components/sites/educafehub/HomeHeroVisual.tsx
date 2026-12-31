"use client";

import { useRef, type PointerEvent } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { Camera, FileText, Maximize2, PenLine } from "lucide-react";
import site from "@/content/site.json";
import {
  MOTION_EASE,
  SNAP_SPRING,
  TILT_SPRING,
  useCanTilt,
  useHydratedReducedMotion,
  usePauseOffscreen,
} from "./HomeMotion";

const CHIP_ITEMS = [
  { id: "cam", Icon: Camera, cls: "home-float-chip home-chip-tl" },
  { id: "kb", Icon: Maximize2, cls: "home-float-chip home-chip-tr" },
  { id: "sig", Icon: PenLine, cls: "home-float-chip home-chip-bl" },
  { id: "pdf", Icon: FileText, cls: "home-float-chip home-chip-br" },
] as const;

function ReadyTick({ delay, reduced }: { delay: number; reduced: boolean }) {
  return (
    <motion.span
      className="home-mock-ready"
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, transform: "scale(0.75)" }}
      animate={reduced ? undefined : { opacity: 1, transform: "scale(1)" }}
      transition={{ duration: 0.28, delay, ease: MOTION_EASE }}
    >
      <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
        <motion.path
          d="M3 8.5L6.5 12L13 4.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={reduced ? undefined : { pathLength: 1 }}
          transition={{ duration: 0.34, delay: delay + 0.04, ease: MOTION_EASE }}
        />
      </svg>
    </motion.span>
  );
}

/**
 * Flat solid Skeleton Handoff plate (opacity only, zero gradient shimmer).
 * Brief wireframe handoff that clears as each workbench card settles in 3D.
 */
function CardSkeletonHandoff({ delay, reduced }: { delay: number; reduced: boolean }) {
  if (reduced) return null;
  return (
    <motion.div
      className="home-mock-skel"
      aria-hidden="true"
      initial={{ opacity: 0.92 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.34, delay, ease: MOTION_EASE }}
    >
      <span className="home-mock-skel-box" />
      <span className="home-mock-skel-line" />
      <span className="home-mock-skel-line is-short" />
    </motion.div>
  );
}

export function HomeHeroVisual() {
  const prefersReduced = useHydratedReducedMotion();
  const canTilt = useCanTilt();
  const { ref: visibilityRef, visible } = usePauseOffscreen<HTMLDivElement>();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawShiftX = useMotionValue(0);
  const rawShiftY = useMotionValue(0);

  const rx = useSpring(rawRx, TILT_SPRING);
  const ry = useSpring(rawRy, TILT_SPRING);
  const shiftX = useSpring(rawShiftX, SNAP_SPRING);
  const shiftY = useSpring(rawShiftY, SNAP_SPRING);

  const boardTransform = useMotionTemplate`rotateX(${rx}deg) rotateY(${ry}deg)`;
  const cardsTransform = useMotionTemplate`translate3d(${shiftX}px, ${shiftY}px, 30px)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!canTilt || e.pointerType !== "mouse") return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    // Gentle wide-strip angles so all 4 horizontal cards stay crisp and legible
    rawRy.set((px - 0.5) * 6);
    rawRx.set((0.5 - py) * 7);
    rawShiftX.set((px - 0.5) * 9);
    rawShiftY.set((py - 0.5) * 5);
  };

  const handlePointerLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    rawShiftX.set(0);
    rawShiftY.set(0);
  };

  const setStageRefs = (node: HTMLDivElement | null) => {
    stageRef.current = node;
    visibilityRef.current = node;
  };

  const mockCardInitial = prefersReduced
    ? false
    : {
        opacity: 0,
        transform: "translate3d(0, 14px, -24px) rotateX(18deg) scale(0.96)",
      };

  const mockCardAnimate = prefersReduced
    ? undefined
    : {
        opacity: 1,
        transform: "translate3d(0, 0px, 0px) rotateX(0deg) scale(1)",
      };

  const isRunning = visible && !prefersReduced;

  return (
    <div
      ref={setStageRefs}
      className={`home-visual-stage${isRunning ? " is-running" : ""}`}
      onPointerMove={canTilt ? handlePointerMove : undefined}
      onPointerLeave={canTilt ? handlePointerLeave : undefined}
    >
      <motion.div
        className="home-visual"
        role="region"
        aria-labelledby="home-visual-title"
        style={{
          transform: canTilt ? boardTransform : undefined,
          transformStyle: "preserve-3d",
        }}
      >
        <div className="home-visual-gridlines" aria-hidden="true" />

        {CHIP_ITEMS.map(({ id, Icon, cls }, idx) => (
          <motion.span
            key={id}
            className={cls}
            aria-hidden="true"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
            animate={prefersReduced ? undefined : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.42, delay: 0.35 + idx * 0.08, ease: MOTION_EASE }}
          >
            <span className="home-chip-bob">
              <Icon size={16} strokeWidth={2} />
            </span>
          </motion.span>
        ))}

        <div className="home-visual-head">
          <div className="home-visual-head-left">
            <span className="home-visual-head-title" id="home-visual-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
              </svg>
              <span className="en-only">{site.home.previewHeader.en}</span>
              <span className="hi-only">{site.home.previewHeader.hi}</span>
            </span>
            <div className="home-visual-status" aria-hidden="true">
              <motion.span
                className="home-visual-typed"
                initial={prefersReduced ? false : { clipPath: "inset(0 100% 0 0)" }}
                animate={prefersReduced ? undefined : { clipPath: "inset(0 0% 0 0)" }}
                transition={{ duration: 1.05, delay: 0.25, ease: MOTION_EASE }}
              >
                <span className="en-only">{site.home.previewStatusLine.en}</span>
                <span className="hi-only">{site.home.previewStatusLine.hi}</span>
              </motion.span>
              <span className="home-visual-caret" />
            </div>
          </div>
          <span className="home-visual-spec">
            <span className="en-only">{site.home.previewBadge.en}</span>
            <span className="hi-only">{site.home.previewBadge.hi}</span>
          </span>
        </div>

        <motion.div
          className="home-visual-grid"
          style={{
            transform: canTilt ? cardsTransform : undefined,
            transformStyle: "preserve-3d",
          }}
        >
          <div className="home-visual-scan" aria-hidden="true" />

          <motion.div
            className="home-mock"
            initial={mockCardInitial}
            animate={mockCardAnimate}
            transition={{ duration: 0.56, delay: 0.08, ease: MOTION_EASE }}
          >
            <CardSkeletonHandoff delay={0.34} reduced={prefersReduced} />
            <ReadyTick delay={0.5} reduced={prefersReduced} />
            <div className="home-mock-art" aria-hidden="true">
              <svg viewBox="0 0 120 74" width="120" height="74" role="presentation">
                <rect x="2" y="2" width="116" height="70" rx="4" fill="#eef3f0" stroke="#b9c8bd" strokeWidth="1.5" />
                {[10, 38, 66, 94].map((x) => (
                  <g key={x}>
                    <rect x={x} y="12" width="20" height="24" rx="2" fill="#ffffff" stroke="#0b6e5d" strokeWidth="1.2" />
                    <circle cx={x + 10} cy="21" r="3.8" fill="#0b6e5d" />
                    <path d={`M${x + 4} 33c0-3.2 2.7-5 6-5s6 1.8 6 5`} fill="#0b6e5d" />
                  </g>
                ))}
                {[10, 38, 66, 94].map((x) => (
                  <g key={`b${x}`}>
                    <rect x={x} y="41" width="20" height="24" rx="2" fill="#ffffff" stroke="#0b6e5d" strokeWidth="1.2" />
                    <circle cx={x + 10} cy="50" r="3.8" fill="#0b6e5d" />
                    <path d={`M${x + 4} 62c0-3.2 2.7-5 6-5s6 1.8 6 5`} fill="#0b6e5d" />
                  </g>
                ))}
              </svg>
            </div>
            <div className="home-mock-text">
              <strong>
                <span className="en-only">{site.home.previewPassportTitle.en}</span>
                <span className="hi-only">{site.home.previewPassportTitle.hi}</span>
              </strong>
              <span>
                <span className="en-only">{site.home.previewPassportMeta.en}</span>
                <span className="hi-only">{site.home.previewPassportMeta.hi}</span>
              </span>
            </div>
          </motion.div>

          <motion.div
            className="home-mock"
            initial={mockCardInitial}
            animate={mockCardAnimate}
            transition={{ duration: 0.56, delay: 0.2, ease: MOTION_EASE }}
          >
            <CardSkeletonHandoff delay={0.46} reduced={prefersReduced} />
            <ReadyTick delay={0.62} reduced={prefersReduced} />
            <div className="home-mock-art" aria-hidden="true">
              <svg viewBox="0 0 120 74" width="120" height="74" role="presentation">
                <rect x="2" y="2" width="116" height="70" rx="4" fill="#eef3f0" stroke="#b9c8bd" strokeWidth="1.5" />
                <rect x="12" y="14" width="96" height="14" rx="2" fill="#ffffff" stroke="#d3ddd5" strokeWidth="1.2" />
                <text x="60" y="25" textAnchor="middle" fill="#0b6e5d" fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif">50 KB</text>
                <rect x="12" y="38" width="96" height="10" rx="2" fill="#d3ddd5" />
                <motion.rect
                  x="12"
                  y="38"
                  width="64"
                  height="10"
                  rx="2"
                  fill="#0b6e5d"
                  style={{ transformBox: "fill-box", transformOrigin: "left center" }}
                  initial={prefersReduced ? false : { scaleX: 0.15 }}
                  animate={prefersReduced ? undefined : { scaleX: 1 }}
                  transition={{ duration: 0.72, delay: 0.35, ease: MOTION_EASE }}
                />
                <line x1="76" y1="34" x2="76" y2="52" stroke="#cf4307" strokeWidth="2" />
                <rect x="12" y="55" width="26" height="10" rx="2" fill="#dff0e9" stroke="#0b6e5d" strokeWidth="1" />
                <text x="25" y="63" textAnchor="middle" fill="#084c40" fontSize="7" fontWeight="700" fontFamily="system-ui, sans-serif">JPG</text>
                <rect x="44" y="55" width="28" height="10" rx="2" fill="#ffffff" stroke="#b9c8bd" strokeWidth="1" />
                <text x="58" y="63" textAnchor="middle" fill="#50625a" fontSize="7" fontWeight="700" fontFamily="system-ui, sans-serif">PNG</text>
                <rect x="78" y="55" width="30" height="10" rx="2" fill="#ffffff" stroke="#b9c8bd" strokeWidth="1" />
                <text x="93" y="63" textAnchor="middle" fill="#50625a" fontSize="7" fontWeight="700" fontFamily="system-ui, sans-serif">WebP</text>
              </svg>
            </div>
            <div className="home-mock-text">
              <strong>
                <span className="en-only">{site.home.previewKbTitle.en}</span>
                <span className="hi-only">{site.home.previewKbTitle.hi}</span>
              </strong>
              <span>
                <span className="en-only">{site.home.previewKbMeta.en}</span>
                <span className="hi-only">{site.home.previewKbMeta.hi}</span>
              </span>
            </div>
          </motion.div>

          <motion.div
            className="home-mock"
            initial={mockCardInitial}
            animate={mockCardAnimate}
            transition={{ duration: 0.56, delay: 0.32, ease: MOTION_EASE }}
          >
            <CardSkeletonHandoff delay={0.58} reduced={prefersReduced} />
            <ReadyTick delay={0.74} reduced={prefersReduced} />
            <div className="home-mock-art" aria-hidden="true">
              <svg viewBox="0 0 120 74" width="120" height="74" role="presentation">
                <rect x="2" y="2" width="116" height="70" rx="4" fill="#eef3f0" stroke="#b9c8bd" strokeWidth="1.5" />
                <rect x="10" y="16" width="100" height="42" rx="3" fill="#ffffff" stroke="#0b6e5d" strokeWidth="1.3" strokeDasharray="4 3" />
                <motion.path
                  d="M22 44c6-16 11-18 14-4 2 8 6-14 13-12 5 2 3 14 9 12 6-2 9-9 15-8 5 1 6 7 12 5 4-1 9-4 13-3"
                  fill="none"
                  stroke="#152420"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={prefersReduced ? false : { pathLength: 0 }}
                  animate={prefersReduced ? undefined : { pathLength: 1 }}
                  transition={{ duration: 0.85, delay: 0.45, ease: MOTION_EASE }}
                />
                <line x1="20" y1="51" x2="100" y2="51" stroke="#d3ddd5" strokeWidth="1.2" />
              </svg>
            </div>
            <div className="home-mock-text">
              <strong>
                <span className="en-only">{site.home.previewSignTitle.en}</span>
                <span className="hi-only">{site.home.previewSignTitle.hi}</span>
              </strong>
              <span>
                <span className="en-only">{site.home.previewSignMeta.en}</span>
                <span className="hi-only">{site.home.previewSignMeta.hi}</span>
              </span>
            </div>
          </motion.div>

          <motion.div
            className="home-mock"
            initial={mockCardInitial}
            animate={mockCardAnimate}
            transition={{ duration: 0.56, delay: 0.44, ease: MOTION_EASE }}
          >
            <CardSkeletonHandoff delay={0.7} reduced={prefersReduced} />
            <ReadyTick delay={0.86} reduced={prefersReduced} />
            <div className="home-mock-art" aria-hidden="true">
              <svg viewBox="0 0 120 74" width="120" height="74" role="presentation">
                <rect x="2" y="2" width="116" height="70" rx="4" fill="#eef3f0" stroke="#b9c8bd" strokeWidth="1.5" />
                <rect x="40" y="12" width="44" height="54" rx="2" fill="#dff0e9" stroke="#0b6e5d" strokeWidth="1.2" />
                <rect x="34" y="8" width="44" height="54" rx="2" fill="#ffffff" stroke="#0b6e5d" strokeWidth="1.4" />
                <rect x="41" y="15" width="30" height="6" rx="1" fill="#cf4307" />
                <text x="56" y="20" textAnchor="middle" fill="#ffffff" fontSize="5.2" fontWeight="700" fontFamily="system-ui, sans-serif">PDF</text>
                <line x1="41" y1="29" x2="71" y2="29" stroke="#b9c8bd" strokeWidth="2.4" />
                <line x1="41" y1="36" x2="67" y2="36" stroke="#b9c8bd" strokeWidth="2.4" />
                <line x1="41" y1="43" x2="71" y2="43" stroke="#b9c8bd" strokeWidth="2.4" />
                <line x1="41" y1="50" x2="58" y2="50" stroke="#0b6e5d" strokeWidth="2.4" />
              </svg>
            </div>
            <div className="home-mock-text">
              <strong>
                <span className="en-only">{site.home.previewPdfTitle.en}</span>
                <span className="hi-only">{site.home.previewPdfTitle.hi}</span>
              </strong>
              <span>
                <span className="en-only">{site.home.previewPdfMeta.en}</span>
                <span className="hi-only">{site.home.previewPdfMeta.hi}</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
