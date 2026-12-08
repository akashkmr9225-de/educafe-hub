"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

if (typeof window !== "undefined") {
  gsap.registerPlugin();
}

const faqs = [
  {
    qEn: "Are the tools really free?",
    qHi: "क्या टूल सच में मुफ़्त हैं?",
    aEn: "Yes. Every tool on this site is free to use — no trial, no credit card, no hidden limits. We show no ads and sell no data.",
    aHi: "हाँ। इस साइट पर हर टूल मुफ़्त है — कोई ट्रायल नहीं, क्रेडिट कार्ड नहीं, कोई छिपी सीमा नहीं। हम कोई विज्ञापन नहीं दिखाते और कोई डेटा नहीं बेचते।",
  },
  {
    qEn: "Do my files leave my browser?",
    qHi: "क्या मेरी फ़ाइलें मेरे ब्राउज़र से बाहर जाती हैं?",
    aEn: "No. All processing happens locally in your browser using WebAssembly and JavaScript. Nothing is uploaded to any server.",
    aHi: "नहीं। सारा काम आपके ब्राउज़र में ही होता है — WebAssembly और JavaScript से। कुछ भी किसी सर्वर पर अपलोड नहीं होता।",
  },
  {
    qEn: "Is there a file size limit?",
    qHi: "क्या फ़ाइल साइज़ की कोई सीमा है?",
    aEn: "The only limit is your device's memory. Large files (hundreds of MB) work if your browser can handle them. For very large batches, process in smaller groups.",
    aHi: "एकमात्र सीमा आपके डिवाइस की मेमोरी है। बड़ी फ़ाइलें (सैकड़ों MB) काम करती हैं अगर आपका ब्राउज़र सम्भाल सके। बहुत बड़े बैच के लिए, छोटे समूहों में करें।",
  },
  {
    qEn: "Do I need to create an account?",
    qHi: "क्या मुझे खाता बनाना पड़ेगा?",
    aEn: "No account needed. Open the site, pick a tool, and start. Your settings persist in localStorage so you don't have to re-enter them.",
    aHi: "खाते की ज़रूरत नहीं। साइट खोलें, टूल चुनें, और शुरू करें। आपकी सेटिंग्स localStorage में रहती हैं ताकि आपको दोबारा न डालनी पड़ें।",
  },
  {
    qEn: "What browsers are supported?",
    qHi: "कौन से ब्राउज़र समर्थित हैं?",
    aEn: "Any modern browser with WebAssembly support — Chrome 57+, Firefox 52+, Safari 11+, Edge 79+. Mobile browsers included.",
    aHi: "कोई भी आधुनिक ब्राउज़र जिसमें WebAssembly हो — Chrome 57+, Firefox 52+, Safari 11+, Edge 79+। मोबाइल ब्राउज़र भी शामिल।",
  },
  {
    qEn: "Can I use these tools offline?",
    qHi: "क्या मैं ये टूल ऑफ़लाइन इस्तेमाल कर सकता हूँ?",
    aEn: "Yes, after first load. The site is a PWA — install it from your browser menu and it works offline. All tools run locally.",
    aHi: "हाँ, पहली बार लोड होने के बाद। साइट PWA है — ब्राउज़र मेनू से इंस्टॉल करें और ऑफ़लाइन काम करें। सारे टूल लोकल चलते हैं।",
  },
  {
    qEn: "What is the School ERP?",
    qHi: "स्कूल ERP क्या है?",
    aEn: "A separate self-hosted application for school administration — admissions, students, fees, attendance, marks, certificates, TC, ID cards, staff. It runs on your server.",
    aHi: "स्कूल प्रशासन के लिए एक अलग सेल्फ-होस्टेड ऐप्लिकेशन — प्रवेश, छात्र, फ़ीस, उपस्थिति, अंक, प्रमाणपत्र, TC, ID कार्ड, स्टाफ। यह आपके सर्वर पर चलता है।",
  },
  {
    qEn: "Who runs EduCafe Hub?",
    qHi: "एडुकैफ़े हब कौन चलाता है?",
    aEn: "EduCafe Hub is run by Akash Kumar Sharma, Saraiya, Muzaffarpur, Bihar 843120, India. Email: educafehub@gmail.com, WhatsApp: +91 87874 79225.",
    aHi: "एडुकैफ़े हब को आकाश कुमार शर्मा चलाते हैं, सरैया, मुज़फ़्फ़रपुर, बिहार 843120, भारत। ईमेल: educafehub@gmail.com, WhatsApp: +91 87874 79225।",
  },
];

export function FAQ() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const itemsRef = useRef<Array<HTMLDetailsElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from(".faq-item", {
        opacity: 0,
        y: 40,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const toggle = (index: number) => {
    const item = itemsRef.current[index];
    if (!item) return;

    const isOpening = openIndex !== index;
    setOpenIndex(isOpening ? index : null);

    if (prefersReducedMotion()) return;

    const content = item.querySelector(".faq-answer") as HTMLElement;
    if (!content) return;

    if (isOpening) {
      content.style.display = "block";
      const height = content.scrollHeight;
      gsap.fromTo(
        content,
        { height: 0, opacity: 0 },
        { height, opacity: 1, duration: 0.4, ease: "power2.out", onComplete: () => (content.style.height = "auto") }
      );
    } else {
      const height = content.scrollHeight;
      gsap.to(content, {
        height: 0,
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => (content.style.display = "none"),
      });
    }
  };

  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <section ref={sectionRef} id="faq" className="faq-section">
      <div className="faq-container">
        <header className="faq-header">
          <h2 className="faq-title">Questions and answers</h2>
          <p className="faq-subtitle">Common things people ask</p>
        </header>
        <div className="faq-list" role="list">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="faq-item"
              ref={(el) => { itemsRef.current[i] = el; }}
              role="listitem"
              onToggle={(e) => {
                if (e.currentTarget.open !== (openIndex === i)) {
                  toggle(i);
                }
              }}
            >
              <summary className="faq-question" onClick={(e) => { e.preventDefault(); toggle(i); }}>
                <span className="faq-q-text">{faq.qEn}</span>
                <span className="faq-chevron" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </summary>
              <div className="faq-answer" style={{ display: openIndex === i ? "block" : "none" }}>
                <p>{faq.aEn}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}