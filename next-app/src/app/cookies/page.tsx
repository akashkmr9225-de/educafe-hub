import type { Metadata } from "next";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, AuthProvider } from "@/components/sites/educafehub/Hero";
import { LegalDoc, Footer } from "@/components/sites/educafehub/Legal";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "EduCafe Hub sets no advertising or tracking cookies. See what your browser stores locally on this device and how to clear it.",
  alternates: { canonical: "https://educafehub.pages.dev/cookies/" },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/cookies/",
    title: "Cookie Policy | EduCafe Hub",
    description:
      "EduCafe Hub sets no advertising or tracking cookies. See what your browser stores locally on this device and how to clear it.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe Hub — Cookie Policy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cookie Policy | EduCafe Hub",
    description:
      "EduCafe Hub sets no advertising or tracking cookies. See what your browser stores locally on this device and how to clear it.",
    images: ["https://educafehub.pages.dev/og-image.png"],
  },
};

export default function Page() {
  return (
    <AuthProvider>
      <div className="wrap" id="top">
        <LanguageBar />
        <main id="main" tabIndex={-1}><LegalDoc doc="cookies" /></main>
        <Footer />
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
