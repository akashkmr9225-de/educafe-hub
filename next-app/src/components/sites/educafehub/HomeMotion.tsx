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
export const TILT_SPRING = { stiffness: 250, damping: 24, mass: 0.55 } as const;
export const SNAP_SPRING = { stiffness: 420, damping: 32, mass: 0.6 } as const;
export const MAGNET_SPRING = { stiffness: 320, damping: 22, mass: 0.5 } as const;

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

/**
 * Shared speed-aware 3D tilt hook (Velocity Tilt 3D).
 * Combines normalized pointer position with clamped pointer velocity (deg/ms)
 * so fast sweeps give a crisp, physical lean that springs back on leave.
 * Strictly inert on touch/coarse pointers and prefers-reduced-motion.
 */
export function useVelocityTilt({
  maxRotate = 6,
  velocityBoost = 2.8,
  liftPx = 4,
}: {
  maxRotate?: number;
  velocityBoost?: number;
  liftPx?: number;
} = {}) {
  const canTilt = useCanTilt();
  const ref = useRef<HTMLDivElement | null>(null);
  const lastRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawTz = useMotionValue(0);

  const rx = useSpring(rawRx, TILT_SPRING);
  const ry = useSpring(rawRy, TILT_SPRING);
  const tz = useSpring(rawTz, SNAP_SPRING);

  const transform = useMotionTemplate`translate3d(0, 0, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg)`;

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!canTilt || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const now = performance.now();

    let vx = 0;
    let vy = 0;
    if (lastRef.current) {
      const dt = Math.max(8, now - lastRef.current.t);
      vx = Math.max(-1.6, Math.min(1.6, ((e.clientX - lastRef.current.x) / dt) * 1.1));
      vy = Math.max(-1.6, Math.min(1.6, ((e.clientY - lastRef.current.y) / dt) * 1.1));
    }
    lastRef.current = { x: e.clientX, y: e.clientY, t: now };

    const clampAngle = (val: number) =>
      Math.max(-(maxRotate + velocityBoost), Math.min(maxRotate + velocityBoost, val));

    rawRy.set(clampAngle((px - 0.5) * 2 * maxRotate + vx * velocityBoost));
    rawRx.set(clampAngle((0.5 - py) * 2 * maxRotate - vy * velocityBoost));
    rawTz.set(liftPx);
  };

  const onPointerLeave = () => {
    lastRef.current = null;
    rawRx.set(0);
    rawRy.set(0);
    rawTz.set(0);
  };

  return { ref, canTilt, transform, onPointerMove, onPointerLeave };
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
  velocityBoost?: number;
  perspective?: number;
  liftPx?: number;
  preserve3d?: boolean;
}

export function TiltSurface3D({
  children,
  className,
  maxRotate = 5,
  velocityBoost = 2.4,
  perspective = 1000,
  liftPx = 4,
  preserve3d = true,
}: TiltSurface3DProps) {
  const { ref, canTilt, transform, onPointerMove, onPointerLeave } = useVelocityTilt({
    maxRotate,
    velocityBoost,
    liftPx,
  });

  return (
    <div
      ref={ref}
      className={className ? `home-tilt-stage ${className}` : "home-tilt-stage"}
      style={{ perspective: `${perspective}px` }}
      onPointerMove={canTilt ? onPointerMove : undefined}
      onPointerLeave={canTilt ? onPointerLeave : undefined}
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

/**
 * Magnetic Button wrapper: subtly pulls toward the pointer on hover using a
 * damped spring, resets smoothly on leave, and composes cleanly with baseZ.
 * Strictly inert on touch/mobile and prefers-reduced-motion.
 */
export function MagneticButton({
  children,
  className,
  strength = 6,
  baseZ = 0,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
  baseZ?: number;
}) {
  const canMagnet = useCanTilt();
  const ref = useRef<HTMLSpanElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNET_SPRING);
  const y = useSpring(rawY, MAGNET_SPRING);
  const transform = useMotionTemplate`translate3d(${x}px, ${y}px, ${baseZ}px)`;

  const handleMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (!canMagnet || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const dy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.span
      ref={ref}
      className={className}
      style={{
        display: "inline-flex",
        transform: canMagnet ? transform : baseZ ? `translate3d(0, 0, ${baseZ}px)` : undefined,
      }}
      onPointerMove={canMagnet ? handleMove : undefined}
      onPointerLeave={canMagnet ? handleLeave : undefined}
    >
      {children}
    </motion.span>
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
    if (target <= 0) return;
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
