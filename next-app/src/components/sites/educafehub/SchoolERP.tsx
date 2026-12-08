"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function SchoolERP() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(".school-erp-card", {
        opacity: 0,
        y: 60,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".school-erp-icon", {
        scale: 0,
        rotation: -180,
        duration: 0.7,
        ease: "elastic.out(1, 0.5)",
        delay: 0.2,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="school-erp" className="school-erp-section">
      <div className="school-erp-container">
        <article className="school-erp-card">
          <div className="school-erp-icon" aria-hidden="true">
            <svg width="72" height="72" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M36 6L10 18v36l26 12 26-12V18L36 6z" stroke="#0e6b54" strokeWidth="3" fill="none" />
              <path d="M36 18V54" stroke="#0e6b54" strokeWidth="2" />
              <path d="M18 30H54M18 40H54" stroke="#0e6b54" strokeWidth="1.5" />
              <circle cx="36" cy="36" r="8" stroke="#e07a2c" strokeWidth="2" fill="none" />
              <path d="M36 28V36H44" stroke="#e07a2c" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <h2 className="school-erp-title">School ERP</h2>
          <p className="school-erp-desc">
            A complete school management system — admissions, students, fees, attendance, marks,
            certificates, TC, ID cards, and staff. Built on PocketBase, runs on your hardware.
          </p>
          <a href="/school-erp/" className="school-erp-link">
            Open School ERP →
          </a>
        </article>
      </div>
    </section>
  );
}