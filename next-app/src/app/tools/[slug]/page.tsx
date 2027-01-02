import { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOOLS, getToolBySlug, getAllToolSlugs } from "@/data/tool-registry";
import { ToolPageContent } from "@/components/sites/educafehub/ToolPageContent";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllToolSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return {
      title: "Tool Not Found — EduCafe Hub",
    };
  }

  return {
    title: tool.seoTitleEn,
    description: tool.seoDescriptionEn,
    alternates: { canonical: `https://educafehub.pages.dev/tools/${tool.slug}/` },
    openGraph: {
      title: `${tool.seoTitleEn} | EduCafe Hub`,
      description: tool.seoDescriptionEn,
      type: "website",
      siteName: "EduCafe Hub",
      url: `https://educafehub.pages.dev/tools/${tool.slug}/`,
      images: [
        {
          url: "https://educafehub.pages.dev/og-image.png",
          width: 1200,
          height: 630,
          alt: `${tool.nameEn} — EduCafe Hub`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${tool.seoTitleEn} | EduCafe Hub`,
      description: tool.seoDescriptionEn,
      images: ["https://educafehub.pages.dev/og-image.png"],
    },
  };
}

export default async function ToolPage({ params }: PageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const url = `https://educafehub.pages.dev/tools/${tool.slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.nameEn,
        url,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
        inLanguage: ["en", "hi"],
        description: tool.seoDescriptionEn,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "EduCafe Hub", item: "https://educafehub.pages.dev/" },
          { "@type": "ListItem", position: 2, name: tool.nameEn, item: url },
        ],
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ToolPageContent tool={tool} />
    </>
  );
}