import type { Metadata } from "next";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, AuthProvider } from "@/components/sites/educafehub/Hero";
import { LegalDoc, Footer } from "@/components/sites/educafehub/Legal";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "Everything on EduCafe Hub is free and no payments are taken on this website — read the refund policy in plain words.",
  alternates: { canonical: "https://educafehub.pages.dev/refund/" },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/refund/",
    title: "Refund Policy | EduCafe Hub",
    description:
      "Everything on EduCafe Hub is free and no payments are taken on this website — read the refund policy in plain words.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe Hub — Refund Policy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Refund Policy | EduCafe Hub",
    description:
      "Everything on EduCafe Hub is free and no payments are taken on this website — read the refund policy in plain words.",
    images: ["https://educafehub.pages.dev/og-image.png"],
  },
};

export default function Page() {
  return (
    <AuthProvider>
      <div className="wrap" id="top">
        <LanguageBar />
        <main id="main" tabIndex={-1}><LegalDoc doc="refund" /></main>
        <Footer />
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
