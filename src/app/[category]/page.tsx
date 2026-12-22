import type { Metadata } from "next";
import { getTrendingMovies, getTrendingAnime, getTrendingKDramas } from "@/lib/tmdb";
import MediaCard from "@/components/MediaCard";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
};

const MAX_PAGE = 500; // TMDB doesn't serve anything past page 500

const CATEGORY_INFO: Record<string, { title: string; description: string; intro: string }> = {
  movies: {
    title: "Trending Movies",
    description:
      "See the movies trending right now, with ratings, cast, trailers and where to stream them.",
    intro:
      "These are the movies people are watching and talking about this week. Open any title for its trailer, cast, ratings, our review when we have one, and where to stream it.",
  },
  anime: {
    title: "Trending Anime",
    description:
      "Discover the anime trending right now: recent Japanese series with ratings, trailers and where to watch.",
    intro:
      "A look at recent Japanese animation with real audience traction, limited to series from the last 18 months. Open a title for its trailer, cast, ratings and where to stream it, then vote in our anime matchups.",
  },
  kdrama: {
    title: "Trending K-Dramas",
    description:
      "Discover the Korean dramas trending right now, with ratings, cast, trailers and where to stream them.",
    intro:
      "The Korean dramas getting attention right now, limited to series from the last 18 months and filtered to scripted dramas. Open a title for its trailer, cast, ratings and where to stream it.",
  },
};

// Reads ?page=2 safely: whole numbers from 1 to 500, anything else becomes page 1
function parsePage(value?: string): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_PAGE) : 1;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const { page } = await searchParams;
  const info = CATEGORY_INFO[category];

  if (!info) {
    return { title: "Page Not Found | MovieWrld", robots: { index: false } };
  }

  const currentPage = parsePage(page);
  const title = currentPage > 1 ? `${info.title}, Page ${currentPage} | MovieWrld` : `${info.title} | MovieWrld`;
  const url = `${SITE_URL}/${category}${currentPage > 1 ? `?page=${currentPage}` : ""}`;

  return {
    title,
    description: info.description,
    alternates: { canonical: url },
    // Deep pages of a constantly changing list aren't worth indexing, but Google can still follow their links
    robots: currentPage > 1 ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description: info.description,
      url,
      siteName: "MovieWrld",
      type: "website",
    },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  // ✅ Await both dynamic params and searchParams for Next.js 15 compliance
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const { category } = resolvedParams;
  const info = CATEGORY_INFO[category];
  if (!info) {
    notFound();
  }

  // Grab the page number from the URL (e.g., ?page=2), default to 1 if it doesn't exist
  const currentPage = parsePage(resolvedSearchParams.page);

  let items: any[] = [];

  // 1. Fetch the correct data based on the URL parameter and current page
  if (category === "movies") {
    items = await getTrendingMovies(currentPage);
  } else if (category === "anime") {
    items = await getTrendingAnime(currentPage);
  } else {
    items = await getTrendingKDramas(currentPage);
  }

  const hasNext = items.length > 0 && currentPage < MAX_PAGE;

  return (
    <main className="min-h-screen bg-gray-950 px-4 md:px-8 py-16">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 uppercase tracking-widest">
          {info.title}
        </h1>
        <p className="text-gray-400 max-w-3xl leading-relaxed mb-12 pb-8 border-b border-white/10">
          {info.intro}
        </p>
        
        {/* Media Grid */}
        {items.length === 0 ? (
          <p className="text-gray-400 py-12 text-center">
            {currentPage > 1
              ? "There's nothing on this page. Head back to the first page."
              : "We couldn't load this list right now. Please try again in a moment."}
          </p>
        ) : (
          <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {items.map((m: any) => {
              const year = m.release_date ? m.release_date.slice(0, 4) : m.first_air_date ? m.first_air_date.slice(0, 4) : "";
              const poster = m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : "/placeholder.png";

              return (
                <MediaCard
                  key={m.id}
                  id={m.id}
                  title={m.title || m.name} 
                  category={category}
                  image={poster}
                  releaseYear={year}
                />
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        <div className="flex justify-center items-center gap-4 mt-16 border-t border-white/10 pt-10">
          {currentPage > 1 ? (
            <Link
              href={currentPage - 1 === 1 ? `/${category}` : `/${category}?page=${currentPage - 1}`}
              className="px-6 py-3 bg-gray-900 border border-white/10 text-white font-bold rounded-lg hover:bg-purple-600 hover:border-purple-600 transition-all"
            >
              ← Previous
            </Link>
          ) : (
            <button disabled className="px-6 py-3 bg-gray-900/50 border border-white/5 text-gray-600 font-bold rounded-lg cursor-not-allowed">
              ← Previous
            </button>
          )}
          
          <span className="text-purple-400 font-bold mx-4 px-4 py-2 bg-purple-900/20 rounded-lg">
            Page {currentPage}
          </span>

          {hasNext ? (
            <Link
              href={`/${category}?page=${currentPage + 1}`}
              className="px-6 py-3 bg-gray-900 border border-white/10 text-white font-bold rounded-lg hover:bg-purple-600 hover:border-purple-600 transition-all"
            >
              Next Page →
            </Link>
          ) : (
            <button disabled className="px-6 py-3 bg-gray-900/50 border border-white/5 text-gray-600 font-bold rounded-lg cursor-not-allowed">
              Next Page →
            </button>
          )}
        </div>
        
      </div>
    </main>
  );
}