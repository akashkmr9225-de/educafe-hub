import type { Metadata } from "next";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, AuthProvider } from "@/components/sites/educafehub/Hero";
import { LegalDoc, Footer } from "@/components/sites/educafehub/Legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How EduCafe Hub handles your data: every tool runs in your browser, files are never uploaded, optional sign-in uses consent only, no ad tracking.",
  alternates: { canonical: "https://educafehub.pages.dev/privacy/" },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/privacy/",
    title: "Privacy Policy | EduCafe Hub",
    description:
      "How EduCafe Hub handles your data: every tool runs in your browser, files are never uploaded, optional sign-in uses consent only, no ad tracking.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe Hub — Privacy Policy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | EduCafe Hub",
    description:
      "How EduCafe Hub handles your data: every tool runs in your browser, files are never uploaded, optional sign-in uses consent only, no ad tracking.",
    images: ["https://educafehub.pages.dev/og-image.png"],
  },
};

export default function Page() {
  return (
    <AuthProvider>
      <div className="wrap" id="top">
        <LanguageBar />
        <main id="main" tabIndex={-1}><LegalDoc doc="privacy" /></main>
        <Footer />
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
