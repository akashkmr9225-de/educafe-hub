"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { Check, Copy, RotateCcw } from "lucide-react";
import site from "@/content/site.json";
import { MOTION_EASE, useHydratedReducedMotion } from "./HomeMotion";

const FAV_KEY = "educafehub_saved_hub";
const FAV_EVENT = "educafe:fav-change";

function subscribeFav(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(FAV_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(FAV_EVENT, cb);
  };
}

function getFavSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(FAV_KEY) === "1";
  } catch {
    return false;
  }
}

function setFavStorage(next: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (next) window.localStorage.setItem(FAV_KEY, "1");
    else window.localStorage.removeItem(FAV_KEY);
    window.dispatchEvent(new Event(FAV_EVENT));
  } catch {
    /* ignore storage quota/privacy restrictions */
  }
}

const BURST_ANGLES = [0, 60, 120, 180, 240, 300] as const;

/**
 * 1) Liquid Heart: rising SVG liquid fill + slosh wave inside a heart clipPath
 *    with lightweight droplet pops on activation. Persists locally in browser.
 *    (Constitution note: shown for Sir's keep/skip review.)
 */
export function LiquidHeartButton() {
  const prefersReduced = useHydratedReducedMotion();
  const saved = useSyncExternalStore(subscribeFav, getFavSnapshot, () => false);
  const [burstTick, setBurstTick] = useState(0);
  const clipId = useId();

  const toggle = () => {
    const next = !saved;
    setFavStorage(next);
    if (next && !prefersReduced) {
      setBurstTick((t) => t + 1);
    }
  };

  return (
    <button
      type="button"
      className={`home-reel-btn home-heart-btn${saved ? " is-saved" : ""}`}
      aria-pressed={saved}
      aria-label={site.home.favAria.en}
      data-i18n-aria="home.favAria"
      onClick={toggle}
    >
      <span className="home-heart-stage" aria-hidden="true">
        <AnimatePresence>
          {burstTick > 0 && saved && !prefersReduced ? (
            <span key={burstTick} className="home-heart-burst">
              {BURST_ANGLES.map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const tx = Math.cos(rad) * 14;
                const ty = Math.sin(rad) * 14;
                return (
                  <motion.span
                    key={deg}
                    className="home-heart-drop"
                    initial={{ opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }}
                    animate={{
                      opacity: 0,
                      transform: `translate3d(${tx}px, ${ty}px, 0) scale(0.35)`,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.48, ease: MOTION_EASE }}
                  />
                );
              })}
            </span>
          ) : null}
        </AnimatePresence>

        <motion.svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          className="home-heart-svg"
          animate={
            saved && !prefersReduced
              ? { scale: [1, 1.24, 0.94, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.42, ease: MOTION_EASE }}
        >
          <defs>
            <clipPath id={clipId}>
              <path d="M12 20.4s-7.2-4.6-9.1-8.9C1.5 8.1 3.5 4.8 7 4.8c2 0 3.7 1.1 5 2.9 1.3-1.8 3-2.9 5-2.9 3.5 0 5.5 3.3 4.1 6.7-1.9 4.3-9.1 8.9-9.1 8.9z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <motion.rect
              x="0"
              y="0"
              width="24"
              height="24"
              fill="#d64545"
              initial={false}
              animate={{
                transform: saved ? "translateY(0px)" : "translateY(22px)",
              }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 220, damping: 20 }
              }
            />
            {saved && !prefersReduced ? (
              <motion.path
                d="M-12 6 Q-6 2 0 6 T12 6 T24 6 T36 6 V24 H-12 Z"
                fill="#c23333"
                initial={{ transform: "translate3d(0px, 14px, 0)" }}
                animate={{ transform: "translate3d(-12px, -4px, 0)" }}
                transition={{ duration: 0.65, ease: MOTION_EASE }}
              />
            ) : null}
          </g>
          <path
            d="M12 20.4s-7.2-4.6-9.1-8.9C1.5 8.1 3.5 4.8 7 4.8c2 0 3.7 1.1 5 2.9 1.3-1.8 3-2.9 5-2.9 3.5 0 5.5 3.3 4.1 6.7-1.9 4.3-9.1 8.9-9.1 8.9z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </motion.svg>
      </span>
      <span className="en-only">{saved ? site.home.favSaved.en : site.home.favSave.en}</span>
      <span className="hi-only">{saved ? site.home.favSaved.hi : site.home.favSave.hi}</span>
    </button>
  );
}

/**
 * 2) Hold to Confirm: requires a deliberate 1.1s hold (pointer or Space/Enter)
 *    to reset search, category filter, and local saved bookmark.
 */
export function HoldToConfirmReset({ onConfirm }: { onConfirm: () => void }) {
  const prefersReduced = useHydratedReducedMotion();
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const progress = useMotionValue(0);
  const animRef = useRef<{ stop: () => void } | null>(null);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdingRef = useRef(false);

  useEffect(() => {
    return () => {
      animRef.current?.stop();
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    };
  }, []);

  const finishHold = () => {
    holdingRef.current = false;
    setHolding(false);
    setDone(true);
    setFavStorage(false);
    onConfirm();
    progress.set(1);
    if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    doneTimerRef.current = setTimeout(() => {
      setDone(false);
      progress.set(0);
    }, 1700);
  };

  const startHold = () => {
    if (holdingRef.current || done) return;
    holdingRef.current = true;
    setHolding(true);
    animRef.current?.stop();
    const duration = prefersReduced ? 0.6 : 1.1;
    animRef.current = animate(progress, 1, {
      duration,
      ease: "linear",
      onComplete: () => {
        if (holdingRef.current) finishHold();
      },
    });
  };

  const cancelHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    animRef.current?.stop();
    if (prefersReduced) {
      progress.set(0);
    } else {
      animRef.current = animate(progress, 0, {
        duration: 0.2,
        ease: MOTION_EASE,
      });
    }
  };

  return (
    <button
      type="button"
      className={`home-reel-btn home-hold-btn${holding ? " is-holding" : ""}${done ? " is-done" : ""}`}
      aria-label={site.home.holdAria.en}
      data-i18n-aria="home.holdAria"
      onPointerDown={(e) => {
        if (e.button === 0 || e.pointerType !== "mouse") startHold();
      }}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          cancelHold();
        }
      }}
      onBlur={cancelHold}
    >
      <motion.span
        className="home-hold-fill"
        aria-hidden="true"
        style={{ scaleX: progress, transformOrigin: "left center" }}
      />
      <span className="home-reel-btn-inner">
        {done ? (
          <Check size={16} strokeWidth={2.4} aria-hidden="true" />
        ) : (
          <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
        )}
        <span className="en-only">
          {done
            ? site.home.holdResetDone.en
            : holding
              ? site.home.holdResetting.en
              : site.home.holdReset.en}
        </span>
        <span className="hi-only">
          {done
            ? site.home.holdResetDone.hi
            : holding
              ? site.home.holdResetting.hi
              : site.home.holdReset.hi}
        </span>
      </span>
    </button>
  );
}

/**
 * 3) Button to Progress: visibly morphs into a filling progress bar during a
 *    real clipboard copy action, then confirms with a check tick in place.
 */
export function CopySiteProgressButton() {
  const prefersReduced = useHydratedReducedMotion();
  const [phase, setPhase] = useState<"idle" | "busy" | "done">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (phase !== "idle") return;
    setPhase("busy");
    const url = "https://educafehub.pages.dev/";
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        ta.remove();
      }
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        ta.remove();
      } catch {
        copied = false;
      }
    }
    const waitMs = prefersReduced ? 80 : 520;
    timerRef.current = setTimeout(() => {
      if (copied) {
        setPhase("done");
        timerRef.current = setTimeout(() => setPhase("idle"), 1900);
      } else {
        setPhase("idle");
      }
    }, waitMs);
  };

  return (
    <button
      type="button"
      className={`home-reel-btn home-copy-btn${phase === "busy" ? " is-busy" : ""}${phase === "done" ? " is-done" : ""}`}
      disabled={phase === "busy"}
      onClick={() => void handleCopy()}
    >
      <span className="home-copy-track" aria-hidden="true">
        {phase === "busy" && !prefersReduced ? (
          <motion.span
            className="home-copy-bar"
            initial={{ transform: "scaleX(0)" }}
            animate={{ transform: "scaleX(1)" }}
            transition={{ duration: 0.5, ease: MOTION_EASE }}
          />
        ) : null}
        {phase === "done" ? (
          <span className="home-copy-bar is-complete" />
        ) : null}
      </span>
      <span className="home-reel-btn-inner">
        {phase === "done" ? (
          <Check size={16} strokeWidth={2.4} aria-hidden="true" />
        ) : (
          <Copy size={16} strokeWidth={2} aria-hidden="true" />
        )}
        <span className="en-only">
          {phase === "done"
            ? site.home.copyLinkDone.en
            : phase === "busy"
              ? site.home.copyLinkBusy.en
              : site.home.copyLink.en}
        </span>
        <span className="hi-only">
          {phase === "done"
            ? site.home.copyLinkDone.hi
            : phase === "busy"
              ? site.home.copyLinkBusy.hi
              : site.home.copyLink.hi}
        </span>
      </span>
    </button>
  );
}

export function HomeReelControls({ onReset }: { onReset: () => void }) {
  return (
    <div className="home-reel-bar">
      <LiquidHeartButton />
      <CopySiteProgressButton />
      <HoldToConfirmReset onConfirm={onReset} />
    </div>
  );
}
