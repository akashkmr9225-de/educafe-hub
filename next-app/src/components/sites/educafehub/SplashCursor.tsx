"use client";
import { useEffect, useRef } from "react";

type MistPuff = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  grow: number;
  a: number;
  maxA: number;
  life: number;
  maxLife: number;
  phase: number;
};

export default function SplashCursor() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    let lastSpawn = 0;
    let lastT = 0;
    let lx = 0;
    let ly = 0;
    let hasPrev = false;
    let mistA = "246, 173, 95";
    let mistB = "242, 146, 56";
    const puffs: MistPuff[] = [];

    const readMistColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const a = cs.getPropertyValue("--im-mist-rgb").trim();
      const b = cs.getPropertyValue("--im-mist-rgb-2").trim();
      mistA = a || "246, 173, 95";
      mistB = b || mistA;
    };
    readMistColors();
    const themeObs = new MutationObserver(readMistColors);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * d;
      canvas.height = h * d;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };

    const spawnMist = (x: number, y: number, count: number, spread: number, intensity: number) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * spread;
        const maxLife = 1.4 + Math.random() * 1.1;
        puffs.push({
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          vx: (Math.random() - 0.5) * 14,
          vy: -6 - Math.random() * 14,
          r: 34 + Math.random() * 42,
          grow: 20 + Math.random() * 24,
          a: 0,
          maxA: (0.026 + Math.random() * 0.024) * intensity,
          life: 0,
          maxLife,
          phase: Math.random() * Math.PI * 2,
        });
      }
      if (puffs.length > 90) {
        puffs.splice(0, puffs.length - 90);
      }
      startLoop();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;
      ctx.clearRect(0, 0, w, h);

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          puffs.splice(i, 1);
          continue;
        }
        const t = p.life / p.maxLife;
        // Gentle mist envelope: soft fade-in, long diffuse fade-out
        const env = t < 0.2 ? t / 0.2 : Math.pow(1 - (t - 0.2) / 0.8, 1.8);
        p.a = p.maxA * env;
        p.x += (p.vx + Math.sin(p.life * 2.2 + p.phase) * 8) * dt;
        p.y += p.vy * dt;
        p.vx *= 0.98;
        p.vy *= 0.985;
        p.r += p.grow * dt;

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(${mistA}, ${p.a.toFixed(4)})`);
        g.addColorStop(0.42, `rgba(${mistB}, ${(p.a * 0.45).toFixed(4)})`);
        g.addColorStop(1, `rgba(${mistB}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (puffs.length > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const startLoop = () => {
      if (running) return;
      running = true;
      lastT = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      if (hasPrev) {
        const dist = Math.hypot(e.clientX - lx, e.clientY - ly);
        if (dist > 10 && now - lastSpawn > 24) {
          spawnMist(e.clientX, e.clientY, 2, 18, 1);
          lastSpawn = now;
        }
      }
      lx = e.clientX;
      ly = e.clientY;
      hasPrev = true;
    };

    const onDown = (e: MouseEvent) => {
      spawnMist(e.clientX, e.clientY, 5, 24, 1.25);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      themeObs.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-splash-cursor="light-saffron-mist"
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9998 }}
    />
  );
}
