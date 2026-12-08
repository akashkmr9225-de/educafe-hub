"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function SiteFooter() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(".footer-row", {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: {
          trigger: section,
          start: "top 90%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <footer ref={sectionRef} id="site-footer" className="site-footer" role="contentinfo">
      <div className="footer-container">
        <div className="footer-row">
          <p className="footer-business">
            EduCafe Hub is run by Akash Kumar Sharma, Saraiya, Muzaffarpur, Bihar 843120, India.
          </p>
        </div>
        <div className="footer-row">
          <address className="footer-contact">
            <a href="mailto:educafehub@gmail.com" className="footer-link">educafehub@gmail.com</a>
            <span className="footer-sep" aria-hidden="true">·</span>
            <a href="https://wa.me/918787479225" className="footer-link" target="_blank" rel="noopener noreferrer">WhatsApp: +91 87874 79225</a>
          </address>
        </div>
        <div className="footer-row footer-bottom">
          <p className="footer-copyright">© 2026 EduCafe Hub. All tools free, no tracking.</p>
        </div>
      </div>
    </footer>
  );
}