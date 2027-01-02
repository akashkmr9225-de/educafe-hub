import type { Metadata } from "next";

import { SampleImagioPage } from "@/components/sites/educafehub/sample/SampleImagioPage";
import "./sample-imagio/sample-imagio.css";

export const metadata: Metadata = {
  title: { absolute: "EduCafe Hub | Free Tools for Schools and Cyber Cafes" },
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
    < >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                name: "EduCafe Hub",
                alternateName: "EduCafeHub",
                url: "https://educafehub.pages.dev/",
                inLanguage: ["en", "hi"],
                description:
                  "Free browser tools for schools and cyber cafes, including passport photo sheets, exact-KB photo resize, signature maker, document scans, PDFs, receipts and marks calculator.",
              },
              {
                "@type": "Organization",
                name: "EduCafe Hub",
                url: "https://educafehub.pages.dev/",
                logo: "https://educafehub.pages.dev/logo.jpg",
              },
            ],
          }),
        }}
      />
      <SampleImagioPage live />

      {/* Top scroll vanish bar */}
      
    </>
  );
}
