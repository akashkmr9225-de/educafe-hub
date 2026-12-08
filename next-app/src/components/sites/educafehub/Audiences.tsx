"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const audiences = [
  {
    id: "school",
    labelEn: "School work",
    labelHi: "स्कूल का काम",
    descEn: "Admissions, fee receipts, marksheets, certificates, ID cards — tools built for school offices and teachers.",
    descHi: "प्रवेश, फ़ीस रसीद, मार्कशीट, प्रमाणपत्र, ID कार्ड — स्कूल ऑफिस और शिक्षकों के लिए बने टूल।",
    icon: (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M32 4L6 14v36l26 10 26-10V14L32 4z" stroke="#0e6b54" strokeWidth="2.5" fill="none" />
        <path d="M32 14V50" stroke="#0e6b54" strokeWidth="2" />
        <path d="M12 26H52M12 36H52" stroke="#0e6b54" strokeWidth="1.5" />
      </svg>
    ),
    color: "#0b3d2e",
    accent: "#0e6b54",
    tools: ["Passport Photo", "Exact KB Photo", "Signature Maker", "Photo + Signature Joiner", "Image to PDF", "PDF Compress", "Receipt / Bill Maker", "Marks & Percentage Calculator", "Document Auto Crop", "Photo to Text"],
  },
  {
    id: "cafe",
    labelEn: "Cyber cafe work",
    labelHi: "साइबर कैफ़े का काम",
    descEn: "Resize, compress, convert, merge, split, OCR, crop — everyday file tasks done in seconds, no software install.",
    descHi: "रीसाइज़, कंप्रेस, कन्वर्ट, जोड़ें, अलग करें, OCR, क्रॉप — रोज़ के फ़ाइल काम सेकंड में, बिना सॉफ़्टवेयर।",
    icon: (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="6" y="10" width="52" height="44" rx="4" stroke="#e07a2c" strokeWidth="2.5" fill="none" />
        <path d="M16 24H48M16 32H48M16 40H36" stroke="#e07a2c" strokeWidth="2" strokeLinecap="round" />
        <circle cx="48" cy="50" r="4" fill="#e07a2c" />
        <circle cx="16" cy="50" r="4" fill="#e07a2c" />
      </svg>
    ),
    color: "#2d1a0b",
    accent: "#e07a2c",
    tools: ["Exact KB Photo", "Image Compressor", "File Converter", "File Tools", "Image to PDF", "PDF Compress", "Document Auto Crop", "Photo to Text"],
  },
];

export function Audiences() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.set(".audience-card", { opacity: 0, y: 80, scale: 0.95 });
      gsap.set(".audience-bg-layer", { y: 100 });

      ScrollTrigger.create({
        trigger: section,
        start: "top 75%",
        onEnter: () => {
          gsap.to(".audience-card", {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1,
            ease: "power3.out",
            stagger: 0.2,
          });
          gsap.to(".audience-bg-layer", {
            y: 0,
            duration: 1.5,
            ease: "power2.out",
            stagger: 0.1,
          });
        },
        once: true,
      });

      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          cardsRef.current.forEach((card, i) => {
            if (card instanceof HTMLElement) {
              const depth = i === 0 ? 0.15 : -0.15;
              card.style.transform = `translateY(${progress * 100 * depth}px)`;
            }
          });
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="audiences" className="audiences-section">
      <div className="audiences-bg">
        <div className="audience-bg-layer" style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(14,107,84,0.15) 0%, transparent 60%)" }} aria-hidden="true" />
        <div className="audience-bg-layer" style={{ background: "radial-gradient(ellipse at 70% 80%, rgba(224,122,44,0.12) 0%, transparent 60%)" }} aria-hidden="true" />
      </div>
      <div className="audiences-container">
        <header className="audiences-header">
          <h2 className="audiences-title">Built for two kinds of work</h2>
          <p className="audiences-subtitle">Same tools, different workflows — pick yours</p>
        </header>
        <div className="audiences-grid" role="list">
          {audiences.map((audience, i) => (
            <article
              key={audience.id}
              className="audience-card"
              role="listitem"
              ref={(el: HTMLElement | null) => { cardsRef.current[i] = el as HTMLDivElement | null; return undefined }}
              style={{ "--accent": audience.accent, "--bg": audience.color } as React.CSSProperties}
            >
              <div className="audience-icon">{audience.icon}</div>
              <h3 className="audience-label">{audience.labelEn}</h3>
              <p className="audience-desc">{audience.descEn}</p>
              <ul className="audience-tools" role="list">
                {audience.tools.slice(0, 5).map((tool, ti) => (
                  <li key={ti}>{tool}</li>
                ))}
                {audience.tools.length > 5 && (
                  <li className="audience-more">+{audience.tools.length - 5} more</li>
                )}
              </ul>
              <a href="/" className="audience-link" aria-label={`Go to ${audience.labelEn} tools`}>
                View tools →
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}