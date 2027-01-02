import type { Metadata } from "next";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { LanguageBar, AuthProvider } from "@/components/sites/educafehub/Hero";
import { Footer } from "@/components/sites/educafehub/Legal";
import { ToolGrid } from "@/components/sites/educafehub/ToolGrid";
import { SchoolErpApp } from "@/components/sites/educafehub/SchoolErpApp";

export const metadata: Metadata = {
  title: "School ERP",
  description:
    "EduCafe School ERP in your browser: students, admissions, attendance, fees, staff, exams, certificates and UDISE+/APAAR readiness counts. Records save on this device.",
  alternates: { canonical: "https://educafehub.pages.dev/school-erp/" },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/school-erp/",
    title: "EduCafe School ERP | EduCafe Hub",
    description:
      "Browser-based School ERP inside EduCafe Hub: students, attendance, fees, exams, certificates and government reports in English and Hindi.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe School ERP",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EduCafe School ERP | EduCafe Hub",
    description:
      "Browser-based School ERP inside EduCafe Hub: students, attendance, fees, exams, certificates and government reports in English and Hindi.",
    images: ["https://educafehub.pages.dev/og-image.png"],
  },
};

export default function Page() {
  return (
    <AuthProvider>
      <div className="wrap" id="top">
        <LanguageBar />
        <main id="main" tabIndex={-1}><SchoolErpApp /></main>
        <ToolGrid />
        <section className="finalcta" aria-label="Contact">
          <p className="finalcta-t">
            <span className="en-only">Questions about the School ERP? Message us.</span>
            <span className="hi-only">स्कूल ERP के बारे में सवाल? हमें संदेश भेजें।</span>
          </p>
          <a className="btn" href="https://wa.me/918787479225" target="_blank" rel="noopener">
            WhatsApp: +91 87874 79225
          </a>{" "}
          <a className="btn ghost" href="mailto:educafehub@gmail.com">
            educafehub@gmail.com
          </a>
        </section>
        <Footer />
        <EduCafeRuntime />
      </div>
    </AuthProvider>
  );
}
