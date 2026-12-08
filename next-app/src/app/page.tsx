import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, Intro, ToolTicker } from "@/components/sites/educafehub/Hero";
import { ScrollReveal } from "@/components/sites/educafehub/ScrollReveal";
import { TaglineReveal } from "@/components/sites/educafehub/TaglineReveal";
import { ToolGrid } from "@/components/sites/educafehub/ToolGrid";
import { ThreeDHero } from "@/components/sites/educafehub/ThreeDHero";
import { HowItWorks } from "@/components/sites/educafehub/HowItWorks";
import { Audiences } from "@/components/sites/educafehub/Audiences";
import { SchoolERP } from "@/components/sites/educafehub/SchoolERP";
import { FAQ } from "@/components/sites/educafehub/FAQ";
import { SiteFooter } from "@/components/sites/educafehub/SiteFooter";

export default function Home() {
  return (
    <div className="wrap" id="top">
      <noscript>
        <div style={{ background: "var(--saffron-bg)", color: "var(--warn)", border: "1px solid var(--warn)", borderRadius: 12, padding: "14px 18px", marginTop: 16, fontWeight: 600 }}>
          JavaScript is off in this browser, so the tools cannot run. Please enable JavaScript and
          reload. / JavaScript बंद है, इसलिए टूल नहीं चलेंगे — कृपया JavaScript चालू करके पेज दोबारा
          खोलें।
        </div>
      </noscript>
      <LanguageBar />
      <Intro />
      <section id="hero-3d" className="hero-3d-section" aria-label="Hero">
        <div className="hero-3d-inner">
          <ThreeDHero />
          <div className="hero-content">
            <ScrollReveal delay={0.1}>
              <TaglineReveal />
            </ScrollReveal>
          </div>
        </div>
      </section>
      <ScrollReveal delay={0.15}>
        <HowItWorks />
      </ScrollReveal>
      <ScrollReveal delay={0.2}>
        <Audiences />
      </ScrollReveal>
      <ToolGrid />
      <ScrollReveal delay={0.2}>
        <SchoolERP />
      </ScrollReveal>
      <ScrollReveal delay={0.25}>
        <FAQ />
      </ScrollReveal>
      <TaglineReveal />
      <ToolTicker />
      <SiteFooter />
      <div className="toast" id="toast" role="status" aria-live="polite">
        <span className="tick">✓</span>
        <span id="toastTxt" />
      </div>
      <a className="totop" href="#top" data-i18n-aria="ariaTop" aria-label="Back to top" data-i18n="totopLbl">
        ↑ Top
      </a>
      <EduCafeRuntime />
    </div>
  );
}