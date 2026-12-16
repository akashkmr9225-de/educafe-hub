import type { Metadata } from "next";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, Intro, AuthProvider, ToolTicker } from "@/components/sites/educafehub/Hero";
import { Footer } from "@/components/sites/educafehub/Legal";
import { ScrollReveal } from "@/components/sites/educafehub/ScrollReveal";
import { TaglineReveal } from "@/components/sites/educafehub/TaglineReveal";
import { Gateway, HowItWorks, FaqHome, FinalCta } from "@/components/sites/educafehub/HomeSections";
import { ToolGrid } from "@/components/sites/educafehub/ToolGrid";

export const metadata: Metadata = {
  alternates: { canonical: "https://educafehub.pages.dev/" },
};

export default function Home() {
  return (
    <AuthProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "EduCafe Hub",
            alternateName: "EduCafeHub",
            url: "https://educafehub.pages.dev/",
          }),
        }}
      />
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
        <ScrollReveal delay={0.1}>
          <Gateway />
        </ScrollReveal>
        <ScrollReveal delay={0.15}>
          <HowItWorks />
        </ScrollReveal>
        <ToolGrid />
        <ScrollReveal delay={0.2}>
          <FaqHome />
        </ScrollReveal>
        <TaglineReveal />
        <ScrollReveal delay={0.1}>
          <FinalCta />
        </ScrollReveal>
        <ToolTicker />
        <Footer />
        <div className="toast" id="toast" role="status" aria-live="polite">
          <span className="tick">✓</span>
          <span id="toastTxt" />
        </div>
        <a className="totop" href="#top" data-i18n-aria="ariaTop" aria-label="Back to top" data-i18n="totopLbl">
          ↑ Top
        </a>
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
