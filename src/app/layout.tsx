import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import "@/app/globals.css"; 
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { GoogleAnalytics } from '@next/third-parties/google';
import AIChatWidget from '@/components/AIChatWidget';
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL, jsonLd } from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#581c87",
};

// This is what Google and Social Media bots read.
// The share image comes from src/app/opengraph-image.tsx
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "MovieWrld | Movie, Anime & K-Drama Reviews, Ratings, Trailers & News",
  description:
    "Reviews, ratings, trailers and news for movies, anime and K-dramas. Vote in anime matchups, find where to stream, and join the conversation.",
  applicationName: "MovieWrld",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "MovieWrld: Movie, Anime & K-Drama Reviews, Ratings & Matchups",
    description:
      "Discover trending movies, anime, and K-dramas. Read our reviews, vote in matchups, watch trailers, and see what others are saying.",
    url: SITE_URL,
    siteName: "MovieWrld",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MovieWrld | Reviews, Ratings, Matchups & News",
    description: "Trailers, reviews, anime matchups and the latest entertainment news.",
  },
};

const siteSchema = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "MovieWrld",
    "url": SITE_URL,
    "logo": `${SITE_URL}/Logo2.png`,
    "sameAs": [
      "https://facebook.com/moviewrld101",
      "https://youtube.com/@maskedi1t",
      "https://tiktok.com/@moviewrld.com",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "MovieWrld",
    "url": SITE_URL,
  },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* ✅ Google AdSense Verification Script (Optimized for Next.js) */}
        <Script
          id="google-adsense-script"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1496050599454972"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />

        {/* ✅ Impact Radius Site Verification */}
        <meta name="impact-site-verification" content="08143a11-f1e4-42eb-82c4-6c2900a73f67" />
      </head>
      <body className="bg-gray-950 text-white antialiased flex flex-col min-h-screen">
        {/* ✅ JSON-LD Organization + WebSite schema for Google */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }}
        />

        <FavoritesProvider>
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </FavoritesProvider>
        
        {/* ✅ Google Analytics 4 Integration */}
        <GoogleAnalytics gaId="G-JN707ZE07C" />
        
        {/* ✅ Floating AI Chat Widget */}
        <AIChatWidget />

        {/* ✅ Vercel Web Analytics */}
        <Analytics />
      </body>
    </html>
  );
}