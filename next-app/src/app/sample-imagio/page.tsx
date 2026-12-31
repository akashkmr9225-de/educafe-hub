import type { Metadata } from "next";
import { SampleImagioPage } from "@/components/sites/educafehub/sample/SampleImagioPage";
import "./sample-imagio.css";

export const metadata: Metadata = {
  title: "EduCafe Hub — Imagio Style Sample Preview",
  description:
    "Isolated warm-cream editorial sample homepage preview for EduCafe Hub. Live homepage remains unchanged.",
  robots: { index: false, follow: false },
};

export default function SampleImagioRoute() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Halant:wght@400;500;600&family=Instrument+Sans:wght@400;500;600;700&display=swap"
      />
      <SampleImagioPage />
    </>
  );
}
