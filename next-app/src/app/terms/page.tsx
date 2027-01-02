import type { Metadata } from "next";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, AuthProvider } from "@/components/sites/educafehub/Hero";
import { LegalDoc, Footer } from "@/components/sites/educafehub/Legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "The terms for using EduCafe Hub — 16 free browser tools for schools, cyber cafes and students, provided as they are.",
  alternates: { canonical: "https://educafehub.pages.dev/terms/" },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/terms/",
    title: "Terms of Use | EduCafe Hub",
    description:
      "The terms for using EduCafe Hub — 16 free browser tools for schools, cyber cafes and students, provided as they are.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe Hub — Terms of Use",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Use | EduCafe Hub",
    description:
      "The terms for using EduCafe Hub — 16 free browser tools for schools, cyber cafes and students, provided as they are.",
    images: ["https://educafehub.pages.dev/og-image.png"],
  },
};

export default function Page() {
  return (
    <AuthProvider>
      <div className="wrap" id="top">
        <LanguageBar />
        <main id="main" tabIndex={-1}><LegalDoc doc="terms" /></main>
        <Footer />
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
