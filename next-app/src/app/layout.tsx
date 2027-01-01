import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import "./educafe.css";
import SplashCursor from "@/components/sites/educafehub/SplashCursor";

export const metadata: Metadata = {
  metadataBase: new URL("https://educafehub.pages.dev"),
  applicationName: "EduCafe Hub",
  title: {
    default: "EduCafe Hub — School & Cyber Cafe",
    template: "%s | EduCafe Hub",
  },
  description:
    "Free in-browser tools for schools and cyber cafes — passport photo sheets, exact-KB photo & signature resize, image to PDF, PDF compress, QR code maker, age & marks calculators, plus 15 free tools. Optional sign in stays on your device; files are never uploaded.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "EduCafe Hub",
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    siteName: "EduCafe Hub",
    url: "https://educafehub.pages.dev/",
    title: "EduCafe Hub — School & Cyber Cafe",
    description:
      "Passport photos, exact-KB resize, signatures, PDFs, QR codes and calculators — free, in your browser, in English and Hindi. Plus 15 free tools.",
    images: [
      {
        url: "https://educafehub.pages.dev/logo.jpg",
        width: 1536,
        height: 1536,
        alt: "EduCafe Hub — free tools for schools and cyber cafes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EduCafe Hub — School & Cyber Cafe",
    description:
      "Passport photos, exact-KB resize, signatures, PDFs, QR codes and calculators — free, in your browser, in English and Hindi. Plus 15 free tools.",
    images: ["https://educafehub.pages.dev/logo.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0b4f4a" },
    { media: "(prefers-color-scheme: dark)", color: "#083532" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light-saffron" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k="educafe-theme";var v=localStorage.getItem(k);var ok=["light-saffron","white","dark","saffron","teal-cream","sky-blue","rose","mint","royal-purple","charcoal-gold"];var t=ok.indexOf(v)!==-1?v:"light-saffron";document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","light-saffron");}})();`,
          }}
        />
      </head>
      <body>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Halant:wght@400;500;600&family=Hind:wght@400;500;600;700&family=Instrument+Sans:wght@400;500;600;700&family=Mukta:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;600&display=swap"
        />
        <SplashCursor />
        {children}
        <Script id="sw-register" strategy="afterInteractive">
          {`if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); }); }`}
        </Script>
      </body>
    </html>
  );
}
