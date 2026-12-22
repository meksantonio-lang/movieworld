import type { Metadata } from 'next';
import { notFound } from "next/navigation";
import BookmarkButton from "@/components/BookmarkButton";
import { getMediaDetails, getMediaCast, getMediaTrailer } from "@/lib/tmdb";
import { supabase } from "@/lib/supabaseClient";
import LikeButton from "@/components/LikeButton";
import CommentSection from "@/components/CommentSection";
import WhereToWatch from "@/components/WhereToWatch";
import RelatedScoops from "@/components/RelatedScoops";
import AdBanner from "@/components/AdBanner"; // ✅ ADDED ADBANNER IMPORT
import {
  SITE_URL,
  CATEGORY_LABELS,
  isCategory,
  typeOfCategory,
  canonicalCategory,
  truncate,
  absoluteUrl,
  jsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

// 💰 Replace with your real AdSense ad unit slot ID once you're approved
const REVIEW_AD_SLOT = "YOUR_SLOT_ID";

type PageProps = {
  params: Promise<{ category: string; id: string }>;
};

// ⭐ Reads a score like "Rating: 8/10" (or "7.5/10") from the review text.
// Returns null if no valid score is found, so the schema simply skips it.
function extractReviewScore(reviewText: string | null): number | null {
  if (!reviewText) return null;
  const match = reviewText.match(/rating:?\s*(\d+(?:\.\d+)?)\s*\/\s*10/i);
  if (!match) return null;
  const score = parseFloat(match[1]);
  return score >= 0 && score <= 10 ? score : null;
}

// ✅ 1. DYNAMIC METADATA GENERATOR (Next.js 15 Async Params)
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category, id } = await params;
  const mediaId = Number(id);

  // Unknown categories and bad ids are not real pages
  if (!isCategory(category) || !Number.isInteger(mediaId) || mediaId <= 0) {
    return { title: "Title Not Found | MovieWrld", robots: { index: false } };
  }

  const tmdbType = typeOfCategory(category);

  const [details, reviewResult] = await Promise.all([
    getMediaDetails(tmdbType, mediaId),
    supabase
      .from("admin_reviews")
      .select("review_text")
      .eq("media_type", tmdbType)
      .eq("media_id", mediaId)
      .maybeSingle(),
  ]);

  if (!details) {
    return { title: "Title Not Found | MovieWrld", robots: { index: false } };
  }

  const title = details.title || details.name;
  const date = details.release_date || details.first_air_date || "";
  const year = date ? date.slice(0, 4) : "";
  const reviewText: string | null = reviewResult.data?.review_text || null;

  // Where Google should treat this title as living (the same show can load under two categories)
  const canonicalUrl = `${SITE_URL}/${canonicalCategory(tmdbType, details, category)}/${mediaId}`;

  const pageTitle = `${title}${year ? ` (${year})` : ""}: ${reviewText ? "Review" : "Ratings"}, Cast & Streaming | MovieWrld`;
  const shareTitle = `${title}${year ? ` (${year})` : ""} | MovieWrld`;

  // Your own review is the best description, because no other site has it
  const description = truncate(
    reviewText || details.overview || `Ratings, cast, trailer and where to stream ${title}.`,
    155
  );

  const posterUrl = details.poster_path 
    ? `https://image.tmdb.org/t/p/w500${details.poster_path}` 
    : `${SITE_URL}/Logo.png`;

  return {
    title: pageTitle,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: shareTitle,
      description,
      url: canonicalUrl,
      siteName: "MovieWrld",
      images: [
        {
          url: posterUrl,
          width: 500,
          height: 750,
          alt: `${title} Poster`,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [posterUrl],
    },
  };
}

// 2. MAIN PAGE COMPONENT (Next.js 15 Async Params)
export default async function MediaPage({ params }: PageProps) {
  const resolvedParams = await params;
  const mediaId = Number(resolvedParams.id);

  // Only real categories and real ids are valid pages
  if (!isCategory(resolvedParams.category) || !Number.isInteger(mediaId) || mediaId <= 0) {
    notFound();
  }

  const category = resolvedParams.category;
  const tmdbType = typeOfCategory(category);

  // 1. Fetch TMDB data and Supabase review concurrently on server
  // The review is matched on BOTH the type and the id (a movie and a TV show can share an id)
  const [details, cast, trailerKey, adminReviewResult] = await Promise.all([
    getMediaDetails(tmdbType, mediaId),
    getMediaCast(tmdbType, mediaId),
    getMediaTrailer(tmdbType, mediaId),
    supabase
      .from("admin_reviews")
      .select("review_text, created_at")
      .eq("media_type", tmdbType)
      .eq("media_id", mediaId)
      .maybeSingle(),
  ]);

  // If TMDB has nothing for this ID, show a proper 404 instead of crashing
  if (!details) {
    notFound();
  }

  const adminReview = adminReviewResult.data?.review_text || null;
  const adminReviewDate = adminReviewResult.data?.created_at || null;
  const adminReviewScore = extractReviewScore(adminReview);

  // 2. Format details
  const title = details.title || details.name;
  
  // Extract specific date and runtime info
  const fullReleaseDate = details.release_date || details.first_air_date || "Unknown Date";
  const year = fullReleaseDate !== "Unknown Date" ? fullReleaseDate.slice(0, 4) : "";
  const runtime = details.runtime ? `${details.runtime} min` : details.episode_run_time?.[0] ? `${details.episode_run_time[0]} min / ep` : "TBA";
  
  const backdrop = details.backdrop_path ? `https://image.tmdb.org/t/p/original${details.backdrop_path}` : null;
  const poster = details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : "/placeholder.png";
  const genres = details.genres ? details.genres.map((g: any) => g.name) : [];

  // Grab the lead actor (first person in the cast array) to tighten the Amazon search
  const leadActor = cast && cast.length > 0 ? cast[0].name : undefined;

  const structuredActors = cast && cast.length > 0 
    ? cast.slice(0, 5).map((actor: any) => ({
        "@type": "PerformanceRole",
        "actor": {
          "@type": "Person",
          "name": actor.name
        },
        "characterName": actor.character
      }))
    : undefined;

  // ⭐ Only report a rating when TMDB actually has votes (no made-up counts)
  const voteCount = Number(details.vote_count) || 0;
  const voteAverage = Number(details.vote_average) || 0;
  const aggregateRating =
    voteCount > 0 && voteAverage > 0
      ? {
          "@type": "AggregateRating",
          "ratingValue": voteAverage,
          "bestRating": 10,
          "ratingCount": voteCount
        }
      : undefined;

  // ⭐ Moviewrld's own score, only included when one was found in the review text
  const reviewRating =
    adminReviewScore !== null
      ? {
          "@type": "Rating",
          "ratingValue": adminReviewScore,
          "bestRating": 10,
          "worstRating": 0
        }
      : undefined;

  // 🔗 The official address of this page, and the breadcrumb trail for Google
  const canonicalCat = canonicalCategory(tmdbType, details, category);
  const canonicalUrl = `${SITE_URL}/${canonicalCat}/${mediaId}`;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": CATEGORY_LABELS[canonicalCat], "item": `${SITE_URL}/${canonicalCat}` },
      { "@type": "ListItem", "position": 3, "name": title, "item": canonicalUrl },
    ],
  };

  return (
    <main className="min-h-screen bg-gray-950 pb-20">
      
      {/* 🤖 ENHANCED JSON-LD SCHEMA FOR GOOGLE RICH RESULTS */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": tmdbType === "movie" ? "Movie" : "TVSeries",
            "name": title,
            "url": canonicalUrl,
            "image": absoluteUrl(poster),
            "description": details.overview || "No synopsis available.",
            "datePublished": fullReleaseDate !== "Unknown Date" ? fullReleaseDate : undefined,
            "genre": genres,
            "actor": structuredActors,
            "aggregateRating": aggregateRating
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs) }}
      />

      {/* HERO BACKDROP */}
      <div className="w-full h-[40vh] md:h-[60vh] relative">
        {backdrop && (
          <img src={backdrop} alt={title} className="w-full h-full object-cover opacity-30" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/80 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-32 md:-mt-48 relative z-10">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* POSTER */}
          <div className="shrink-0 w-48 md:w-72 rounded-2xl overflow-hidden shadow-2xl border border-white/10 mx-auto md:mx-0">
            <img src={poster} alt={title} className="w-full h-auto object-cover" />
          </div>

          {/* DETAILS & LIKE BUTTON */}
          <div className="flex flex-col justify-end pt-4 md:pt-16">
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <LikeButton mediaId={mediaId} mediaType={tmdbType} />
              <BookmarkButton 
                media={{
                  id: mediaId,
                  title: title,
                  category: category,
                  image: poster,
                  year: year || ""
                }} 
              />
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black text-white mb-4 drop-shadow-md">
              {title}
            </h1>

            {/* 📊 NEW RELEASE DATE & RUNTIME BADGES */}
            <div className="flex flex-wrap items-center gap-3 mb-6 text-sm font-medium text-gray-300">
              {fullReleaseDate !== "Unknown Date" && (
                <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1 rounded-full shadow-inner">
                  <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  {fullReleaseDate}
                </span>
              )}
              {runtime !== "TBA" && (
                <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1 rounded-full shadow-inner">
                  <svg className="w-4 h-4 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {runtime}
                </span>
              )}
              {genres && genres.length > 0 && (
                <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1 rounded-full shadow-inner">
                  {genres[0]}
                </span>
              )}
            </div>

            <p className="text-gray-300 text-lg leading-relaxed max-w-3xl mb-8">
              {details.overview || "No synopsis available for this title."}
            </p>
          </div>
        </div>

        {/* 🎬 WHERE TO WATCH (TMDB FREE STREAMING + AMAZON AFFILIATE) */}
        <div className="mt-16">
          <WhereToWatch 
            id={mediaId} 
            mediaType={tmdbType}
            movieTitle={title} 
            releaseYear={year} 
            topActor={leadActor} 
          />
        </div>

        {/* ⭐ MOVIEWRLD CRITIC REVIEW */}
        {adminReview && (
          <div className="mt-16">
            
            {/* ✅ CONDITIONAL ADSENSE BANNER */}
            <div className="mb-8">
               <AdBanner adSlot={REVIEW_AD_SLOT} />
            </div>

            <div className="bg-gradient-to-br from-purple-900/30 via-gray-900 to-gray-900 border border-purple-500/30 rounded-2xl p-6 md:p-8 shadow-xl">
              
              {/* 🤖 GOOGLE REVIEW SCHEMA INJECTION */}
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: jsonLd({
                    "@context": "https://schema.org",
                    "@type": "Review",
                    "name": `${title} review by Moviewrld`,
                    "url": canonicalUrl,
                    "itemReviewed": {
                      "@type": tmdbType === "movie" ? "Movie" : "TVSeries",
                      "name": title
                    },
                    "author": {
                      "@type": "Organization",
                      "name": "Moviewrld"
                    },
                    "datePublished": adminReviewDate || undefined,
                    "reviewRating": reviewRating,
                    "reviewBody": adminReview,
                    "publisher": {
                      "@type": "Organization",
                      "name": "Moviewrld"
                    }
                  })
                }}
              />

              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🌍</span>
                <h3 className="text-xl md:text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 uppercase">
                  Moviewrld Review
                </h3>
              </div>
              
              <p className="text-gray-200 text-lg not-italic font-medium leading-relaxed whitespace-pre-wrap">
                {adminReview}
              </p>
              
              <p className="text-purple-400 text-xs font-bold uppercase tracking-widest mt-4 text-right">
                — Official Editorial
              </p>
            </div>
          </div>
        )}

        {/* CAST LIST */}
        {cast && cast.length > 0 && (
          <div className="mt-16">
            <h3 className="text-2xl font-bold text-white mb-6 uppercase tracking-widest border-b border-white/10 pb-4">Top Cast</h3>
            <div className="flex overflow-x-auto gap-4 pb-4 snap-x custom-scrollbar">
              {cast.map((actor: any) => (
                <div key={actor.id} className="shrink-0 w-32 snap-start">
                  <div className="w-32 h-40 bg-gray-900 rounded-lg overflow-hidden mb-3">
                    {actor.profile_path ? (
                      <img src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`} alt={actor.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-700">No Photo</div>
                    )}
                  </div>
                  <h5 className="text-white font-bold text-sm line-clamp-1">{actor.name}</h5>
                  <p className="text-gray-500 text-xs line-clamp-1">{actor.character}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRAILER EMBED */}
        {trailerKey && (
          <div className="mt-16">
            <h3 className="text-2xl font-bold text-white mb-6 uppercase tracking-widest border-b border-white/10 pb-4">Official Trailer</h3>
            <div className="aspect-video w-full max-w-4xl bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${trailerKey}?rel=0`}
                title="Official Trailer"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        )}

        {/* COMMUNITY REVIEW SECTION */}
        <div className="mt-24">
          <RelatedScoops mediaId={mediaId} mediaType={tmdbType} />
          <CommentSection mediaId={mediaId} mediaType={tmdbType} />
        </div>

      </div>
    </main>
  );
}