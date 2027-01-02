import type { Metadata } from "next";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, AuthProvider } from "@/components/sites/educafehub/Hero";
import { ToolGrid } from "@/components/sites/educafehub/ToolGrid";
import { Footer } from "@/components/sites/educafehub/Legal";

export const metadata: Metadata = {
  title: "Cyber Cafe Tools",
  description:
    "All 16 free cyber cafe tools: passport photo sheets, exact-KB photo and signature resize, document scans, OCR, image to PDF, PDF compress, receipts and marks calculator.",
  alternates: { canonical: "https://educafehub.pages.dev/cyber-cafe/" },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/cyber-cafe/",
    title: "Cyber Cafe Tools | EduCafe Hub",
    description:
      "All 16 free cyber cafe tools: passport photo sheets, exact-KB resize, signatures, document scans, OCR, PDFs, receipts and marks calculator.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe Hub cyber cafe tools",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cyber Cafe Tools | EduCafe Hub",
    description:
      "All 16 free cyber cafe tools: passport photo sheets, exact-KB resize, signatures, document scans, OCR, PDFs, receipts and marks calculator.",
    images: ["https://educafehub.pages.dev/og-image.png"],
  },
};

export default function Page() {
  return (
    <AuthProvider>
      <div className="wrap" id="top">
        <LanguageBar />
        <h1 className="sr-only">Cyber Cafe Tools — 16 Free Tools</h1>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            margin: "14px 0 4px",
            padding: "12px 16px",
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 14,
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 15 }}>
            <span className="en-only">Need School ERP (students, fees, attendance, reports)?</span>
            <span className="hi-only">स्कूल ERP (छात्र, फ़ीस, उपस्थिति, रिपोर्ट) चाहिए?</span>
          </span>
          <a className="btn small" href="/school-erp/">
            <span className="en-only">Open School ERP →</span>
            <span className="hi-only">स्कूल ERP खोलें →</span>
          </a>
        </div>
        <main id="main" tabIndex={-1}><ToolGrid /></main>
        <Footer />
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
