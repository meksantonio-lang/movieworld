import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { getMediaDetails } from "@/lib/tmdb";
import { SITE_URL, CATEGORY_LABELS, canonicalCategory, truncate, jsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

type PageProps = {
  searchParams: Promise<{ page?: string }>;
};

function parsePage(value?: string): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

const pageHref = (page: number) => (page <= 1 ? "/reviews" : `/reviews?page=${page}`);

// Reads a score like "Rating: 8/10" from the review text
function extractScore(text: string): number | null {
  const match = text.match(/rating:?\s*(\d+(?:\.\d+)?)\s*\/\s*10/i);
  if (!match) return null;
  const score = parseFloat(match[1]);
  return score >= 0 && score <= 10 ? score : null;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { page } = await searchParams;
  const current = parsePage(page);

  const title =
    current > 1
      ? `Moviewrld Reviews, Page ${current} | MovieWrld`
      : "Moviewrld Reviews: Movie, Anime & K-Drama Reviews | MovieWrld";
  const description =
    "Honest reviews of movies, anime and K-dramas from the MovieWrld team, with our verdict, ratings, cast and where to watch.";
  const url = `${SITE_URL}${pageHref(current)}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: current > 1 ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, siteName: "MovieWrld", type: "website" },
  };
}

export default async function ReviewsPage({ searchParams }: PageProps) {
  const { page } = await searchParams;
  const current = parsePage(page);
  const from = (current - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data: rows, count } = await supabase
    .from("admin_reviews")
    .select("media_id, media_type, review_text, created_at", { count: "exact" })
    .order("created_at", { ascending: false, nullsFirst: false })
    .range(from, to);

  const totalPages = Math.max(1, Math.ceil((count || 0) / PAGE_SIZE));
  if (current > totalPages) {
    notFound();
  }

  // Look up each title on TMDB (results are cached for an hour)
  const cards = (
    await Promise.all(
      (rows || []).map(async (row) => {
        const type = row.media_type === "movie" ? "movie" : "tv";
        try {
          const details = await getMediaDetails(type, row.media_id);
          if (!details) return null;
          const category = canonicalCategory(type, details, "anime");
          const date = details.release_date || details.first_air_date || "";
          return {
            id: row.media_id as number,
            name: (details.title || details.name) as string,
            year: date ? date.slice(0, 4) : "",
            poster: details.poster_path as string | null,
            category,
            excerpt: truncate(row.review_text, 200),
            score: extractScore(row.review_text),
          };
        } catch {
          return null;
        }
      })
    )
  ).filter((card): card is NonNullable<typeof card> => card !== null);

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Moviewrld Reviews",
    "url": `${SITE_URL}${pageHref(current)}`,
    "numberOfItems": cards.length,
    "itemListElement": cards.map((card, index) => ({
      "@type": "ListItem",
      "position": from + index + 1,
      "url": `${SITE_URL}/${card.category}/${card.id}`,
      "name": `${card.name} review`,
    })),
  };

  return (
    <main className="min-h-screen bg-gray-950 px-4 md:px-8 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(itemListSchema) }} />

      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 uppercase tracking-widest">
          Moviewrld Reviews
        </h1>
        <p className="text-gray-400 max-w-3xl leading-relaxed mb-12 pb-8 border-b border-white/10">
          Our honest take on movies, anime and K-dramas: what works, what doesn&apos;t, and whether it&apos;s worth your time.
          Open any review for the full verdict, cast, trailer and where to stream it.
        </p>

        {cards.length === 0 ? (
          <p className="text-gray-400 py-12 text-center">No reviews to show yet. Check back soon!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cards.map((card) => (
              <Link
                key={`${card.category}-${card.id}`}
                href={`/${card.category}/${card.id}`}
                className="group flex gap-5 bg-purple-950/30 border border-purple-900/50 hover:border-purple-500 rounded-xl p-4 transition-colors"
              >
                <div className="shrink-0 w-24 h-36 rounded-lg overflow-hidden bg-gray-900">
                  {card.poster ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w342${card.poster}`}
                      alt={`${card.name} poster`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-purple-700 font-black text-xs uppercase text-center px-1">
                      No poster
                    </div>
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-purple-900/50 text-purple-300">
                      {CATEGORY_LABELS[card.category]}
                    </span>
                    {card.score !== null && (
                      <span className="text-xs font-bold text-yellow-400">★ {card.score}/10</span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-white leading-snug group-hover:text-pink-400 transition-colors">
                    {card.name}
                    {card.year && <span className="text-gray-500 font-medium"> ({card.year})</span>} review
                  </h2>
                  <p className="text-sm text-gray-400 mt-2 line-clamp-3">{card.excerpt}</p>
                  <span className="mt-auto pt-3 text-xs font-bold uppercase tracking-widest text-pink-400">
                    Read the review →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination (real links, so search engines can follow them) */}
        {totalPages > 1 && (
          <nav aria-label="Review pages" className="mt-14 flex items-center justify-center gap-4">
            {current > 1 ? (
              <Link
                href={pageHref(current - 1)}
                rel="prev"
                className="px-5 py-2 rounded-lg bg-gray-900 border border-white/10 text-white font-bold text-sm hover:bg-purple-600 hover:border-purple-600 transition-all"
              >
                ← Newer
              </Link>
            ) : (
              <span className="px-5 py-2 rounded-lg bg-gray-900/50 border border-white/5 text-gray-600 font-bold text-sm">← Newer</span>
            )}
            <span className="text-purple-400 font-bold px-4 py-2 bg-purple-900/20 rounded-lg text-sm">
              Page {current} of {totalPages}
            </span>
            {current < totalPages ? (
              <Link
                href={pageHref(current + 1)}
                rel="next"
                className="px-5 py-2 rounded-lg bg-gray-900 border border-white/10 text-white font-bold text-sm hover:bg-purple-600 hover:border-purple-600 transition-all"
              >
                Older →
              </Link>
            ) : (
              <span className="px-5 py-2 rounded-lg bg-gray-900/50 border border-white/5 text-gray-600 font-bold text-sm">Older →</span>
            )}
          </nav>
        )}
      </div>
    </main>
  );
}