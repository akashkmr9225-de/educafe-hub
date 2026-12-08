"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Step {
  number: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

const steps: Step[] = [
  {
    number: "01",
    titleEn: "Open the tool",
    titleHi: "टूल खोलें",
    descEn: "Click any tool from the homepage — no login, no install.",
    descHi: "होमपेज से कोई भी टूल चुनें — लॉगिन नहीं, इंस्टॉल नहीं।",
  },
  {
    number: "02",
    titleEn: "Upload or enter data",
    titleHi: "डेटा अपलोड करें",
    descEn: "Drop a photo, type numbers, or paste text — everything runs in your browser.",
    descHi: "फ़ोटो डालें, अंक लिखें, या टेक्स्ट चिपकाएँ — सब आपके ब्राउज़र में चलता है।",
  },
  {
    number: "03",
    titleEn: "Adjust settings",
    titleHi: "सेटिंग्स बदलें",
    descEn: "Pick size, quality, format, or KB target — live preview updates instantly.",
    descHi: "साइज़, क्वालिटी, फ़ॉर्मेट, या KB लक्ष्य चुनें — लाइव प्रीव्यू तुरंत अपडेट होता है।",
  },
  {
    number: "04",
    titleEn: "Download result",
    titleHi: "परिणाम डाउनलोड करें",
    descEn: "Get your file in seconds — clean, watermark-free, ready to use.",
    descHi: "कुछ ही सेकंड में अपनी फ़ाइल पाएँ — साफ़, बिना वॉटरमार्क, उपयोग के लिए तैयार।",
  },
];

export function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.set(".howitworks-card", { opacity: 0, y: 60, rotationX: -15 });
      gsap.set(".howitworks-number", { scale: 0.5, opacity: 0 });
      gsap.set(".howitworks-icon", { scale: 0, rotation: -90 });

      const cards = section.querySelectorAll(".howitworks-card");
      ScrollTrigger.batch(cards, {
        interval: 0.1,
        batchMax: 4,
        onEnter: (elements) =>
          gsap.to(elements, {
            opacity: 1,
            y: 0,
            rotationX: 0,
            scale: 1,
            rotation: 0,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.12,
          }),
        start: "top 80%",
        once: true,
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="how-it-works" className="howitworks-section">
      <div className="howitworks-container">
        <header className="howitworks-header">
          <h2 className="howitworks-title">How it works</h2>
          <p className="howitworks-subtitle">Four steps — no account, no upload to a server, no waiting</p>
        </header>
        <div className="howitworks-grid" role="list">
          {steps.map((step, i) => (
            <article
              key={i}
              className="howitworks-card"
              role="listitem"
              ref={(el: HTMLElement | null) => { cardsRef.current[i] = el as HTMLDivElement | null; return undefined }}
            >
              <div className="howitworks-number">{step.number}</div>
              <div className="howitworks-icon" aria-hidden="true">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {i === 0 && (
                    <path
                      d="M12 36V18M12 18L6 24M12 18L18 24M36 36H24M24 36L30 30M24 36L30 42"
                      stroke="#0e6b54"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {i === 1 && (
                    <path
                      d="M24 12V36M12 24L24 12L36 24M12 36H36"
                      stroke="#0e6b54"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {i === 2 && (
                    <>
                      <circle cx="24" cy="24" r="16" stroke="#0e6b54" strokeWidth="2.5" />
                      <path d="M24 16V32M16 24H32" stroke="#0e6b54" strokeWidth="2.5" strokeLinecap="round" />
                    </>
                  )}
                  {i === 3 && (
                    <path
                      d="M36 12L12 36M36 36L12 12"
                      stroke="#0e6b54"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
              </div>
              <h3 className="howitworks-step-title">{step.titleEn}</h3>
              <p className="howitworks-step-desc">{step.descEn}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}