"use client";

import { useEffect, useRef } from "react";
import { TOOLS } from "@/data/tool-registry";
import { ScrollReveal } from "@/components/sites/educafehub/ScrollReveal";
import { gsap } from "gsap";

const ICONS: Record<string, React.ReactNode> = {
  "passport-photo": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="2" width="22" height="24" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2" />
      <path d="M7 22h14M14 16v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  "exact-kb-photo": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4" y="4" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M14 8V20M8 14H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <text x="14" y="24" textAnchor="middle" fontSize="6" fill="currentColor">KB</text>
    </svg>
  ),
  "signature-maker": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M6 22c0-4 4-6 8-6s8 2 8 6M6 16c0-3 3-5 7-5s7 2 7 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M14 6v4M14 18v4" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  ),
  "photo-signature-joiner": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="2" width="22" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3" y="16" width="22" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M14 14V16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  "image-to-pdf": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M18 4L24 10V24H6V4H18Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M18 4V10H24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="9" y="10" width="10" height="6" rx="1" stroke="currentColor" strokeWidth="1" />
      <path d="M11 13h6M14 10v6" stroke="currentColor" strokeWidth="1" />
    </svg>
  ),
  "pdf-compress": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M18 4L24 10V24H6V4H18Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M18 4V10H24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 16h8M14 12v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8 20h12" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  ),
  "image-compressor": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4" y="4" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 14h8M14 10v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M7 20h14" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  ),
  "file-converter": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M6 6h10l6 6v10H6V6z" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M16 6v6h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 12L18 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 12L10 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  "file-tools": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="3" width="10" height="22" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="15" y="3" width="10" height="22" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 10h4M8 14h4M8 18h4M20 10h4M20 14h4M20 18h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  "receipt-bill-maker": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M6 4h16v20H6V4z" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M6 10h16M10 6v4M10 16v4M10 20v4" stroke="currentColor" strokeWidth="1" />
      <path d="M14 8h6M14 12h6M14 16h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  "marks-percentage-calculator": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="3" width="22" height="22" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 11h10M9 15h6M9 19h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <text x="14" y="23" textAnchor="middle" fontSize="5" fill="currentColor">%</text>
    </svg>
  ),
  "document-auto-crop": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4" y="4" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 4l4-4M24 4l4-4M4 24l-4 4M24 24l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 14h8M14 10v8" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
    </svg>
  ),
  "photo-to-text": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4" y="4" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 12h12M8 16h10M8 20h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  "document-scanner": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="3" width="22" height="22" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 10h14M7 14h14M7 18h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 4v4M14 20v4" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  ),
};

const COLORS: Record<string, string> = {
  "passport-photo": "#0F766E",
  "exact-kb-photo": "#2563EB",
  "signature-maker": "#B45309",
  "photo-signature-joiner": "#0891B2",
  "image-to-pdf": "#DC2626",
  "pdf-compress": "#EA580C",
  "image-compressor": "#059669",
  "file-converter": "#4F46E5",
  "file-tools": "#CA8A04",
  "receipt-bill-maker": "#0D9488",
  "marks-percentage-calculator": "#16A34A",
  "document-auto-crop": "#65A30D",
  "photo-to-text": "#7C3AED",
  "document-scanner": "#0B3D2E",
  };

export function ToolGrid() {
  const gridRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Array<HTMLAnchorElement | null>>([]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const cards = Array.from(grid.querySelectorAll<HTMLAnchorElement>(".tool-card"));
    if (cards.length === 0) return;

    cards.forEach((card) => {
      let raf: number;
      const handleMouseMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rx = ((y - cy) / cy) * -8;
        const ry = ((x - cx) / cx) * 8;

        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
        });
      };

      const handleMouseLeave = () => {
        cancelAnimationFrame(raf);
        gsap.to(card, {
          transform: "perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0px)",
          duration: 0.4,
          ease: "power2.out",
        });
      };

      card.addEventListener("mousemove", handleMouseMove);
      card.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        card.removeEventListener("mousemove", handleMouseMove);
        card.removeEventListener("mouseleave", handleMouseLeave);
      };
    });
  }, []);

  return (
    <section id="tools" aria-label="Tools" ref={gridRef}>
      <div className="sec-head">
        <h2 data-i18n="gridTitle">All tools</h2>
      </div>
      <p className="sec-sub" data-i18n="gridSub">
        Tap a tool to open it — each tool opens on its own page, with nothing else around it.
      </p>
      <div className="toolgrid">
        {TOOLS.map((t, i) => (
          <ScrollReveal key={t.slug} delay={Math.min(i, 12) * 0.06}>
            <a
              className="tool-card"
              href={`/tools/${t.slug}/`}
              ref={(el) => { cardsRef.current[i] = el; }}
              style={{ "--tc": COLORS[t.slug] || "#0F766E" } as React.CSSProperties}
            >
              <span className="tc-no">Tool {i + 1}</span>
              <span className="tc-ic" aria-hidden="true">
                {ICONS[t.slug] || (
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <rect x="3" y="6" width="22" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M8 12h12M8 16h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )}
              </span>
              <span className="tc-name">
                <span className="en-only">{t.nameEn}</span>
                <span className="hi-only">{t.nameHi}</span>
              </span>
            </a>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}