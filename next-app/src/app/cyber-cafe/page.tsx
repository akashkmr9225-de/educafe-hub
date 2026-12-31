import type { Metadata } from "next";
import Link from "next/link";
import site from "@/content/site.json";
import { EduCafeRuntime } from "@/components/sites/educafehub/EduCafeRuntime";
import { AuthProvider } from "@/components/sites/educafehub/Hero";
import { SubPageNav } from "@/components/sites/educafehub/SubPageNav";
import { ToolGrid } from "@/components/sites/educafehub/ToolGrid";
import { Footer } from "@/components/sites/educafehub/Legal";

export const metadata: Metadata = {
  title: "Cyber Cafe Tools | EduCafe Hub",
  description:
    "Cyber cafe tools only: passport photo sheets, exact-KB photo and signature resize, image to PDF, PDF compress, QR code maker and calculators, free in your browser, in English and Hindi. 2026.",
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/cyber-cafe/",
    title: "Cyber Cafe Tools | EduCafe Hub",
    description:
      "Only the tools: passport photos, exact-KB resize, signatures, PDFs, QR codes and calculators, free in your browser, in English and Hindi. 2026.",
    images: [
      {
        url: "https://educafehub.pages.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "EduCafe Hub cyber cafe tools",
      },
    ],
  },
};

export default function Page() {
  return (
    <AuthProvider>
      <div className="wrap" id="top">
        <SubPageNav activePath="/cyber-cafe/" />
        <section className="im-sub-banner" aria-labelledby="cafe-h1">
          <span className="im-sub-eyebrow">
            <span className="en-only">{site.home.cafeTag.en}</span>
            <span className="hi-only">{site.home.cafeTag.hi}</span>
          </span>
          <h1 id="cafe-h1">
            <span className="en-only">{site.home.cafeTitle.en}</span>
            <span className="hi-only">{site.home.cafeTitle.hi}</span>
          </h1>
          <p>
            <span className="en-only">{site.home.editorial.cafeRowMeta.en}</span>
            <span className="hi-only">{site.home.editorial.cafeRowMeta.hi}</span>
          </p>
          <div className="im-sub-banner-actions">
            <Link href="/school-erp/" prefetch={false} className="btn ghost">
              <span className="en-only">{site.home.editorial.heroSchoolLink.en}</span>
              <span className="hi-only">{site.home.editorial.heroSchoolLink.hi}</span>
            </Link>
            <Link href="/" prefetch={false} className="btn ghost">
              <span className="en-only">Back to Home</span>
              <span className="hi-only">होम पर वापस जाएँ</span>
            </Link>
          </div>
        </section>
        <ToolGrid />
        <EduCafeRuntime />
      </div>
      <div className="im-sub-footer-shell">
        <div className="im-sub-footer-wrap">
          <Footer />
        </div>
      </div>
    </AuthProvider>
  );
}
