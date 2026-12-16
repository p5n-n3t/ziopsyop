import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { PixelBlastBackground } from "@/components/fx/PixelBlastBackground";
import { BootGate } from "@/components/fx/BootGate";
import { PersistentSupport } from "@/components/support/PersistentSupport";
import "./globals.css";

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jet = JetBrains_Mono({
  variable: "--font-jet",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://ziopsyop.me";

const SITE_DESCRIPTION =
  "ZIOPSYOP is an open-source counter-propaganda platform documenting Israeli information operations — comparing more than 1.47 million messages from 20 multilingual news sources alongside separate Discord and Reddit archives.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ZIOPSYOP — Signal From Noise | Influence Operation Forensics",
    template: "%s | ZIOPSYOP",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "OSINT",
    "influence operations",
    "psyop analysis",
    "counter-propaganda",
    "media framing analysis",
    "Israel Lebanon conflict",
    "propaganda detection",
    "Reddit forensics",
    "ForbiddenBromance",
    "counter-intelligence",
    "data journalism",
    "Lebanon",
    "astroturfing detection",
    "Israeli media bias",
    "Channel 14",
    "UNIFIL ceasefire violations",
    "narrative analysis",
    "information warfare",
    "media comparison",
    "terror framing",
    "civilian casualties reporting",
    "battlefield analytics",
    "IHL compliance",
    "open source intelligence",
  ],
  authors: [{ name: "ZIOPSYOP" }],
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "ZIOPSYOP",
    title: "ZIOPSYOP — Signal From Noise",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ZIOPSYOP — Signal From Noise. Influence operation forensics.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ZIOPSYOP — Signal From Noise",
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: "#060608",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (


    <html
      lang="en"
      className={`${grotesk.variable} ${jet.variable} h-full antialiased dark bg-background`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "ZIOPSYOP",
              alternateName: "Signal From Noise",
              url: "https://ziopsyop.me",
              description: SITE_DESCRIPTION,
              publisher: {
                "@type": "Organization",
                name: "ZIOPSYOP",
                url: "https://ziopsyop.me",
              },
              potentialAction: {
                "@type": "SearchAction",
                target: "https://ziopsyop.me/?q={search_term_string}",
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ResearchProject",
              name: "ZIOPSYOP — Influence Operation Forensics",
              description:
                "Open-source counter-propaganda platform analyzing 1.47M+ messages across 20 multilingual news channels to document media framing patterns in the Israel-Lebanon conflict.",
              url: "https://ziopsyop.me",
              about: [
                { "@type": "Thing", name: "Information Operations" },
                { "@type": "Thing", name: "Media Framing Analysis" },
                { "@type": "Thing", name: "Israel-Lebanon Conflict" },
                { "@type": "Thing", name: "Counter-Propaganda" },
                { "@type": "Thing", name: "OSINT" },
              ],
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background">
        <PixelBlastBackground />
        <BootGate>
          {children}
          <PersistentSupport />
        </BootGate>
        <AnalyticsTracker />
        <div className="crt-overlay" aria-hidden="true" />

        {/* Tianji Analytics */}
        <Script
          src="https://numbers.trumpstein.me/tracker.js"
          data-website-id="cmrhhotbu0007lftpqiuihnpw"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
