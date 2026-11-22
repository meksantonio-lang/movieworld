import type { Metadata } from 'next';
import Script from 'next/script';
import "@/app/globals.css"; 
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { GoogleAnalytics } from '@next/third-parties/google';
import AIChatWidget from '@/components/AIChatWidget';
import { Analytics } from "@vercel/analytics/next";

// This is what Google and Social Media bots read
export const metadata: Metadata = {
  metadataBase: new URL("https://moviewrld.com"),
  title: "MovieWrld 🌍 | Ratings, Reviews, Watchlist, Watch movies, Trailers & News",
  description:
    "Your ultimate hub for trending movies, anime, and K-dramas. Watch official trailers, join the community of movie lovers and read the latest Hollywood and anime news, drop reviews, explore cast details, and get movie recommendations based on your mood and preferences.",
  keywords: [
    "Movies",
    "Anime",
    "K-Drama",
    "Movie Reviews",
    "Movie Ratings",
    "Movie Recommendations",
    "Movie News",
    "Movie Cast",
    "Movie Details",
    "Trailers",
    "Entertainment News",
    "Hollywood Gossip",
    "MovieWrld",
    "Moviewrld",
    "Ratings",
  ],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "MovieWrld - Ratings, Reviews, Trailers & News",
    description:
      "Discover top trending movies, anime, and K-dramas. Catch up on the latest celebrity scoops, watch official trailers, and see what others are saying.",
    url: "https://moviewrld.com",
    siteName: "MovieWrld",
    images: [
      {
        url: "https://moviewrld.com/Logo.png", 
        width: 512,
        height: 512,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MovieWrld | Ultimate Entertainment Hub & News",
    description: "Watch trailers, catch up on Hollywood scoops, and rate your favorite movies, anime, and K-dramas.",
    images: ["https://moviewrld.com/Logo.png"],
  },
};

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

        {/* ✅ JSON-LD Organization Schema for Google */}
        <Script
          id="organization-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "url": "https://moviewrld.com",
              "logo": "https://moviewrld.com/Logo2.png",
            }),
          }}
        />
      </head>
      <body className="bg-gray-950 text-white antialiased flex flex-col min-h-screen">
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