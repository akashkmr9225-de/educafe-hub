"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;
export const TILT_SPRING = { stiffness: 240, damping: 24, mass: 0.55 } as const;
export const SNAP_SPRING = { stiffness: 420, damping: 32, mass: 0.6 } as const;

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeFinePointer(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(FINE_POINTER_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getFinePointerSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerFalse(): boolean {
  return false;
}

export function useHydratedReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, getServerFalse);
}

export function useFinePointer(): boolean {
  return useSyncExternalStore(subscribeFinePointer, getFinePointerSnapshot, getServerFalse);
}

export function useCanTilt(): boolean {
  const prefersReduced = useHydratedReducedMotion();
  const finePointer = useFinePointer();
  return finePointer && !prefersReduced;
}

export function usePauseOffscreen<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setVisible(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, visible };
}

export function HomeMotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface SectionReveal3DProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  tiltDeg?: number;
  risePx?: number;
}

export function SectionReveal3D({
  children,
  className,
  delay = 0,
  tiltDeg = 4.5,
  risePx = 22,
}: SectionReveal3DProps) {
  const prefersReduced = useHydratedReducedMotion();

  return (
    <div className="home-persp">
      <motion.div
        className={className}
        initial={
          prefersReduced
            ? false
            : {
                opacity: 0,
                transform: `translate3d(0, ${risePx}px, -14px) rotateX(${tiltDeg}deg)`,
              }
        }
        whileInView={
          prefersReduced
            ? undefined
            : {
                opacity: 1,
                transform: "translate3d(0, 0px, 0px) rotateX(0deg)",
              }
        }
        viewport={{ once: true, amount: "some" }}
        transition={{
          duration: 0.68,
          delay,
          ease: MOTION_EASE,
        }}
        style={{ transformOrigin: "50% 100%" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface TiltSurface3DProps {
  children: ReactNode;
  className?: string;
  maxRotate?: number;
  perspective?: number;
  liftPx?: number;
  preserve3d?: boolean;
}

export function TiltSurface3D({
  children,
  className,
  maxRotate = 6,
  perspective = 1000,
  liftPx = 4,
  preserve3d = true,
}: TiltSurface3DProps) {
  const canTilt = useCanTilt();
  const ref = useRef<HTMLDivElement | null>(null);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawTz = useMotionValue(0);

  const rx = useSpring(rawRx, TILT_SPRING);
  const ry = useSpring(rawRy, TILT_SPRING);
  const tz = useSpring(rawTz, SNAP_SPRING);

  const transform = useMotionTemplate`translate3d(0, 0, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!canTilt || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));
    rawRy.set((clampedX - 0.5) * 2 * maxRotate);
    rawRx.set((0.5 - clampedY) * 2 * maxRotate);
    rawTz.set(liftPx);
  };

  const handlePointerLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    rawTz.set(0);
  };

  return (
    <div
      ref={ref}
      className={className ? `home-tilt-stage ${className}` : "home-tilt-stage"}
      style={{ perspective: `${perspective}px` }}
      onPointerMove={canTilt ? handlePointerMove : undefined}
      onPointerLeave={canTilt ? handlePointerLeave : undefined}
    >
      <motion.div
        className="home-tilt-plane"
        style={{
          transform: canTilt ? transform : undefined,
          transformStyle: preserve3d ? "preserve-3d" : undefined,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface StatCounterProps {
  target: number;
  labelEn: string;
  labelHi: string;
  metaEn: string;
  metaHi: string;
  delay?: number;
}

export function HomeStatCounter({
  target,
  labelEn,
  labelHi,
  metaEn,
  metaHi,
  delay = 0,
}: StatCounterProps) {
  const prefersReduced = useHydratedReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const countMv = useMotionValue(target);
  const [display, setDisplay] = useState(target);
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (prefersReduced || !inView || hasRunRef.current) return;
    hasRunRef.current = true;
    if (target <= 0) {
      return;
    }
    countMv.set(0);
    const controls = animate(countMv, target, {
      duration: target > 5 ? 0.72 : 0.48,
      delay,
      ease: MOTION_EASE,
      onUpdate: (latest) => {
        setDisplay(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [countMv, delay, inView, prefersReduced, target]);

  return (
    <motion.div
      ref={ref}
      className="home-stat"
      initial={
        prefersReduced
          ? false
          : {
              opacity: 0,
              transform: "translate3d(0, 14px, -8px) rotateX(10deg)",
            }
      }
      whileInView={
        prefersReduced
          ? undefined
          : {
              opacity: 1,
              transform: "translate3d(0, 0px, 0px) rotateX(0deg)",
            }
      }
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.6, delay, ease: MOTION_EASE }}
    >
      <span className="home-stat-value">
        <span className="home-sr-only">{target}</span>
        <span aria-hidden="true">{prefersReduced ? target : display}</span>
      </span>
      <span className="home-stat-label">
        <span className="en-only">{labelEn}</span>
        <span className="hi-only">{labelHi}</span>
      </span>
      <span className="home-stat-meta">
        <span className="en-only">{metaEn}</span>
        <span className="hi-only">{metaHi}</span>
      </span>
    </motion.div>
  );
}
