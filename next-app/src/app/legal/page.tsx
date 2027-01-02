import type { Metadata } from "next";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, AuthProvider } from "@/components/sites/educafehub/Hero";
import { LegalSection, Footer } from "@/components/sites/educafehub/Legal";

export const metadata: Metadata = {
  title: "Legal & Contact",
  description:
    "Privacy policy, terms of use, disclaimer, about and contact details for EduCafe Hub — free browser tools for schools and cyber cafes.",
  alternates: { canonical: "https://educafehub.pages.dev/legal/" },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/legal/",
    title: "Legal & Contact | EduCafe Hub",
    description:
      "Privacy policy, terms of use, disclaimer, about and contact details for EduCafe Hub — free browser tools for schools and cyber cafes.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe Hub — Legal & Contact",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Legal & Contact | EduCafe Hub",
    description:
      "Privacy policy, terms of use, disclaimer, about and contact details for EduCafe Hub — free browser tools for schools and cyber cafes.",
    images: ["https://educafehub.pages.dev/og-image.png"],
  },
};

export default function LegalPage() {
  return (
    <AuthProvider>
      <div className="wrap" id="top">
        <LanguageBar />
        <main id="main" tabIndex={-1}><LegalSection /></main>
        <Footer />
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
