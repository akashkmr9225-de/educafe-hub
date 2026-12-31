import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUp, Check } from "lucide-react";
import site from "@/content/site.json";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, AuthProvider } from "@/components/sites/educafehub/Hero";
import { Footer } from "@/components/sites/educafehub/Legal";
import { HomeHero, HomeTrust, HomeFaq } from "@/components/sites/educafehub/HomeSections";
import { HomeTools } from "@/components/sites/educafehub/HomeTools";
import { HomeTicker } from "@/components/sites/educafehub/HomeTicker";
import { HomeMotionRoot } from "@/components/sites/educafehub/HomeMotion";
import { HomeQuickMenu } from "@/components/sites/educafehub/HomeQuickMenu";

export const metadata: Metadata = {
  title: "EduCafe Hub | Free Tools for Schools and Cyber Cafes",
  description:
    "15 free browser tools for schools and cyber cafes: passport photos, exact-KB resize, signatures, document scans, PDFs, receipts and marks calculator.",
  alternates: { canonical: "https://educafehub.pages.dev/" },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/",
    title: "EduCafe Hub | Free Tools for Schools and Cyber Cafes",
    description:
      "15 free browser tools for schools and cyber cafes: passport photos, exact-KB resize, signatures, document scans, PDFs, receipts and marks calculator.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe Hub free browser tools for schools and cyber cafes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EduCafe Hub | Free Tools for Schools and Cyber Cafes",
    description:
      "15 free browser tools for schools and cyber cafes: passport photos, exact-KB resize, signatures, document scans, PDFs, receipts and marks calculator.",
    images: ["https://educafehub.pages.dev/og-image.png"],
  },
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
            inLanguage: ["en", "hi"],
            description:
              "Free browser tools for schools and cyber cafes, including passport photo sheets, exact-KB photo resize, signature maker, document scans, PDFs, receipts and marks calculator.",
          }),
        }}
      />
      <div className="wrap home-page" id="top">
        <a className="home-skip" href="#main-content">
          <span className="en-only">{site.home.skipLink.en}</span>
          <span className="hi-only">{site.home.skipLink.hi}</span>
        </a>
        <noscript>
          <div className="home-noscript">
            JavaScript is off in this browser, so the tools cannot run. Please enable JavaScript and
            reload. / JavaScript बंद है, इसलिए टूल नहीं चलेंगे — कृपया JavaScript चालू करके पेज दोबारा
            खोलें।
          </div>
        </noscript>
        <header className="home-header">
          <Link
            href="/"
            className="home-brand"
            aria-label={site.home.brandAria.en}
            data-i18n-aria="home.brandAria"
          >
            <svg className="home-brand-mark" viewBox="0 0 64 64" width="38" height="38" aria-hidden="true">
              <rect width="64" height="64" rx="10" fill="#0d6e5b" />
              <path d="M23.5 15 Q32 6.5 40.5 15" fill="none" stroke="#ffb37a" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M27.8 18.6 Q32 14.2 36.2 18.6" fill="none" stroke="#ffb37a" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="32" cy="22" r="2.6" fill="#ffb37a" />
              <path d="M32 46.5 C28.5 43.2 22 41.6 16 42.4 V26.4 C22 25.4 28.5 27 32 30.4 Z" fill="#ffffff" />
              <path d="M32 30.4 C35.5 27 42 25.4 48 26.4 V42.4 C42 41.6 35.5 43.2 32 46.5 Z" fill="#ffffff" />
              <path d="M32 30.4 V46.5" stroke="#0a5546" strokeWidth="2.4" />
              <path d="M20.5 31.5 C23.8 30.9 26.8 31.6 29.3 33.6 M20.5 36.8 C23.8 36.2 26.8 36.9 29.3 38.9 M43.5 31.5 C40.2 30.9 37.2 31.6 34.7 33.6 M43.5 36.8 C40.2 36.2 37.2 36.9 34.7 38.9" stroke="#0a5546" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
            <span className="home-brand-name">EduCafe Hub</span>
          </Link>
          <div className="home-header-controls">
            <HomeQuickMenu />
            <LanguageBar />
          </div>
        </header>
        <main id="main-content" className="home-main" tabIndex={-1}>
          <HomeMotionRoot>
            <HomeHero />
            <HomeTools />
            <HomeTrust />
            <HomeFaq />
            <HomeTicker />
          </HomeMotionRoot>
          <div className="home-totop-row">
            <a
              className="home-totop"
              href="#top"
              data-i18n-aria="ariaTop"
              aria-label="Back to top"
            >
              <ArrowUp size={16} strokeWidth={2.2} aria-hidden="true" />
              <span className="en-only">{site.home.totop.en}</span>
              <span className="hi-only">{site.home.totop.hi}</span>
            </a>
          </div>
        </main>
        <Footer />
        <div className="toast" id="toast" role="status" aria-live="polite">
          <span className="tick" aria-hidden="true">
            <Check size={14} strokeWidth={2.5} />
          </span>
          <span id="toastTxt" />
        </div>
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
