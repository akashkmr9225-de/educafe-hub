"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Globe,
  GraduationCap,
  HardDrive,
  Monitor,
  Wallet,
} from "lucide-react";
import site from "@/content/site.json";
import { TOOLS } from "@/data/tool-registry";
import { HomeHeroVisual } from "./HomeHeroVisual";
import {
  HomeStatCounter,
  MagneticButton,
  MOTION_EASE,
  SectionReveal3D,
  TiltSurface3D,
  useHydratedReducedMotion,
} from "./HomeMotion";

const STEPS = [
  { t: "how1T", d: "how1D", fb: "1. Pick your tool", fd: "18 free tools for the jobs a school office and cyber cafe do every day." },
  { t: "how2T", d: "how2D", fb: "2. Add your photo or file", fd: "Everything runs on this device. Your file is never uploaded to any server." },
  { t: "how3T", d: "how3D", fb: "3. Download and print", fd: "The finished file is ready in seconds, sized exactly as the form asks." },
] as const;

export function HowItWorks() {
  return (
    <section aria-label="How it works">
      <div className="sec-head">
        <h2 data-i18n="sections.howItWorks">How it works</h2>
      </div>
      <div className="owner">
        {STEPS.map((s) => (
          <div className="card" key={s.t}>
            <h3 data-i18n={s.t}>{s.fb}</h3>
            <p data-i18n={s.d}>{s.fd}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FaqHome() {
  return (
    <section aria-label="Frequently asked questions">
      <div className="sec-head">
        <h2 data-i18n="faq.title">FAQ</h2>
      </div>
      <div className="faqhome">
        {site.faq.items.map((it, i) => (
          <details className="faqitem" key={i}>
            <summary>
              <span className="en-only">{it.q.en}</span>
              <span className="hi-only">{it.q.hi}</span>
            </summary>
            <p>
              <span className="en-only">{it.a.en}</span>
              <span className="hi-only">{it.a.hi}</span>
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Gateway() {
  return (
    <section aria-label="Choose your work">
      <div className="sec-head">
        <h2>
          <span className="en-only">What do you need today?</span>
          <span className="hi-only">आज आपको क्या चाहिए?</span>
        </h2>
      </div>
      <div className="owner">
        <div className="card">
          <h3>
            <span className="en-only">School</span>
            <span className="hi-only">स्कूल</span>
          </h3>
          <p>
            <span className="en-only">
              The EduCafe School ERP first, then all the school tools below it.
            </span>
            <span className="hi-only">
              पहले एडुकैफ़े स्कूल ERP, फिर नीचे सभी स्कूल टूल।
            </span>
          </p>
          <p style={{ marginTop: 16 }}>
            <a className="btn" href="/school-erp/">
              <span className="en-only">Open School</span>
              <span className="hi-only">स्कूल खोलें</span>
            </a>
          </p>
        </div>
        <div className="card">
          <h3>
            <span className="en-only">Cyber Cafe</span>
            <span className="hi-only">साइबर कैफ़े</span>
          </h3>
          <p>
            <span className="en-only">
              Only the tools. Passport photos, resize, PDF and the daily cafe jobs.
            </span>
            <span className="hi-only">
              सिर्फ़ टूल। पासपोर्ट फ़ोटो, रीसाइज़, PDF और कैफ़े के रोज़ के काम।
            </span>
          </p>
          <p style={{ marginTop: 16 }}>
            <a className="btn" href="/cyber-cafe/">
              <span className="en-only">Open Cyber Cafe</span>
              <span className="hi-only">साइबर कैफ़े खोलें</span>
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="finalcta" aria-label="Get started">
      <p className="finalcta-t" data-i18n="finalCtaT">
        Start with the job in front of you. It is free, and it takes seconds.
      </p>
      <a className="btn" href="#tools" data-i18n="heroCta">
        See all 12 tools
      </a>
    </section>
  );
}

const TRUST_ICONS = {
  free: Wallet,
  browser: Globe,
  device: HardDrive,
} as const;

export function HomeHero() {
  const prefersReduced = useHydratedReducedMotion();

  return (
    <section className="home-hero" aria-labelledby="home-hero-heading">
      <div className="home-hero-grid">
        <div className="home-hero-copy">
          <div className="home-hero-copy-main">
            <motion.h1
              id="home-hero-heading"
              className="home-h1"
              initial={prefersReduced ? false : { opacity: 0, transform: "translate3d(0, 10px, 0)" }}
              animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
              transition={{ duration: 0.5, ease: MOTION_EASE }}
            >
              <span className="en-only">{site.home.heroTitle.en}</span>
              <span className="hi-only">{site.home.heroTitle.hi}</span>
            </motion.h1>
            <motion.p
              className="home-lead"
              initial={prefersReduced ? false : { opacity: 0, transform: "translate3d(0, 8px, 0)" }}
              animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
              transition={{ duration: 0.5, delay: 0.08, ease: MOTION_EASE }}
            >
              <span className="en-only">{site.home.heroLead.en}</span>
              <span className="hi-only">{site.home.heroLead.hi}</span>
            </motion.p>
          </div>
          <ul className="home-hero-checks">
            {site.home.heroChecks.map((item, idx) => (
              <motion.li
                key={item.id}
                initial={prefersReduced ? false : { opacity: 0, transform: "translate3d(-4px, 4px, 0)" }}
                animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0, 0)" }}
                transition={{ duration: 0.36, delay: 0.16 + idx * 0.06, ease: MOTION_EASE }}
              >
                <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                <span className="en-only">{item.en}</span>
                <span className="hi-only">{item.hi}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        <HomeHeroVisual />
      </div>

      <div className="home-choice-block">
        <h2 className="home-choice-heading">
          <span className="en-only">{site.home.choiceTitle.en}</span>
          <span className="hi-only">{site.home.choiceTitle.hi}</span>
        </h2>
        <div className="home-entries">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, transform: "translate3d(0, 14px, -8px) rotateX(4deg)" }}
            animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0px, 0px) rotateX(0deg)" }}
            transition={{ duration: 0.54, delay: 0.2, ease: MOTION_EASE }}
            className="home-persp"
          >
            <TiltSurface3D maxRotate={2.5} velocityBoost={1.2} perspective={1100} liftPx={2}>
              <Link className="home-entry home-entry-school" href="/school-erp/" prefetch={false}>
                <div className="home-entry-band">
                  <span className="home-entry-ic" aria-hidden="true">
                    <GraduationCap size={22} strokeWidth={1.85} />
                  </span>
                  <h3>
                    <span className="en-only">{site.home.schoolTitle.en}</span>
                    <span className="hi-only">{site.home.schoolTitle.hi}</span>
                  </h3>
                </div>
                <div className="home-entry-body">
                  <p>
                    <span className="en-only">{site.home.schoolDesc.en}</span>
                    <span className="hi-only">{site.home.schoolDesc.hi}</span>
                  </p>
                  <MagneticButton className="home-btn-magnet" strength={4} baseZ={10}>
                    <span className="home-btn home-btn-teal">
                      <span className="en-only">{site.home.schoolCta.en}</span>
                      <span className="hi-only">{site.home.schoolCta.hi}</span>
                      <ArrowRight className="home-btn-arrow" size={16} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                  </MagneticButton>
                </div>
              </Link>
            </TiltSurface3D>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, transform: "translate3d(0, 14px, -8px) rotateX(4deg)" }}
            animate={prefersReduced ? undefined : { opacity: 1, transform: "translate3d(0, 0px, 0px) rotateX(0deg)" }}
            transition={{ duration: 0.54, delay: 0.28, ease: MOTION_EASE }}
            className="home-persp"
          >
            <TiltSurface3D maxRotate={2.5} velocityBoost={1.2} perspective={1100} liftPx={2}>
              <Link className="home-entry home-entry-cafe" href="/cyber-cafe/" prefetch={false}>
                <div className="home-entry-band">
                  <span className="home-entry-ic" aria-hidden="true">
                    <Monitor size={22} strokeWidth={1.85} />
                  </span>
                  <h3>
                    <span className="en-only">{site.home.cafeTitle.en}</span>
                    <span className="hi-only">{site.home.cafeTitle.hi}</span>
                  </h3>
                </div>
                <div className="home-entry-body">
                  <p>
                    <span className="en-only">{site.home.cafeDesc.en}</span>
                    <span className="hi-only">{site.home.cafeDesc.hi}</span>
                  </p>
                  <MagneticButton className="home-btn-magnet" strength={4} baseZ={10}>
                    <span className="home-btn home-btn-outline">
                      <span className="en-only">{site.home.cafeCta.en}</span>
                      <span className="hi-only">{site.home.cafeCta.hi}</span>
                      <ArrowRight className="home-btn-arrow" size={16} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                  </MagneticButton>
                </div>
              </Link>
            </TiltSurface3D>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function HomeTrust() {
  return (
    <section className="home-section home-trust" aria-labelledby="home-trust-heading">
      <SectionReveal3D tiltDeg={2.5} risePx={16}>
        <div className="home-trust-panel">
          <div className="home-trust-head">
            <h2 id="home-trust-heading" className="home-h2">
              <span className="en-only">{site.home.trustTitle.en}</span>
              <span className="hi-only">{site.home.trustTitle.hi}</span>
            </h2>
          </div>

          <div className="home-stats-row">
            <HomeStatCounter
              target={TOOLS.length}
              labelEn={site.home.statToolsLabel.en}
              labelHi={site.home.statToolsLabel.hi}
              metaEn={site.home.statToolsMeta.en}
              metaHi={site.home.statToolsMeta.hi}
              delay={0}
            />
            <HomeStatCounter
              target={2}
              labelEn={site.home.statLangsLabel.en}
              labelHi={site.home.statLangsLabel.hi}
              metaEn={site.home.statLangsMeta.en}
              metaHi={site.home.statLangsMeta.hi}
              delay={0.08}
            />
            <HomeStatCounter
              target={0}
              labelEn={site.home.statUploadsLabel.en}
              labelHi={site.home.statUploadsLabel.hi}
              metaEn={site.home.statUploadsMeta.en}
              metaHi={site.home.statUploadsMeta.hi}
              delay={0.16}
            />
          </div>

          <div className="home-trust-grid">
            {site.home.trustItems.map((item) => {
              const Icon = TRUST_ICONS[item.id as keyof typeof TRUST_ICONS] ?? HardDrive;
              return (
                <div className="home-trust-item" key={item.id}>
                  <span className="home-trust-ic" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.9} />
                  </span>
                  <h3>
                    <span className="en-only">{item.title.en}</span>
                    <span className="hi-only">{item.title.hi}</span>
                  </h3>
                  <p>
                    <span className="en-only">{item.desc.en}</span>
                    <span className="hi-only">{item.desc.hi}</span>
                  </p>
                </div>
              );
            })}
          </div>
          <p className="home-trust-note">
            <span className="en-only">{site.home.trustNote.en}</span>
            <span className="hi-only">{site.home.trustNote.hi}</span>
          </p>
        </div>
      </SectionReveal3D>
    </section>
  );
}

export function HomeFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section className="home-section home-faq" aria-labelledby="home-faq-heading">
      <SectionReveal3D tiltDeg={2.5} risePx={14}>
        <div className="home-faq-head">
          <div>
            <h2 id="home-faq-heading" className="home-h2">
              <span className="en-only">{site.faq.title.en}</span>
              <span className="hi-only">{site.faq.title.hi}</span>
            </h2>
            <p className="home-sub">
              <span className="en-only">{site.home.faqSubtitle.en}</span>
              <span className="hi-only">{site.home.faqSubtitle.hi}</span>
            </p>
          </div>
        </div>
        <div className="home-faq-list">
          {site.faq.items.map((it, i) => {
            const isOpen = openIdx === i;
            const btnId = `home-faq-btn-${i}`;
            const panelId = `home-faq-panel-${i}`;
            return (
              <div className={`home-faq-item${isOpen ? " is-open" : ""}`} key={i}>
                <h3 className="home-faq-h3">
                  <button
                    type="button"
                    id={btnId}
                    className="home-faq-summary"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIdx(isOpen ? null : i)}
                  >
                    <span className="home-faq-q">
                      <span>
                        <span className="en-only">{it.q.en}</span>
                        <span className="hi-only">{it.q.hi}</span>
                      </span>
                    </span>
                    <ChevronDown className="home-faq-chevron" size={18} strokeWidth={2} aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  aria-hidden={!isOpen}
                  className="home-faq-collapse"
                >
                  <div className="home-faq-collapse-inner">
                    <p className="home-faq-answer">
                      <span className="en-only">{it.a.en}</span>
                      <span className="hi-only">{it.a.hi}</span>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SectionReveal3D>
    </section>
  );
}
