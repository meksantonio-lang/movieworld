import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import NewsGrid from "@/components/NewsGrid";
import { SITE_URL } from "@/lib/seo";

// This forces Next.js to ALWAYS fetch fresh data instead of using a cached snapshot
export const dynamic = "force-dynamic";

// Initialize Supabase client for server-side fetching
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const PAGE_SIZE = 12;

type PageProps = {
  searchParams: Promise<{ page?: string }>;
};

// Reads ?page=2 safely: whole numbers from 1 up, anything else becomes page 1
function parsePage(value?: string): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

const pageHref = (page: number) => (page <= 1 ? "/feed" : `/feed?page=${page}`);

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { page } = await searchParams;
  const current = parsePage(page);

  const title =
    current > 1
      ? `The Feed, Page ${current} | MovieWrld`
      : "The Feed: Anime Matchups, Comparisons & Entertainment News | MovieWrld";
  const description =
    "Anime matchups, which-to-watch comparisons, and the latest movie, anime and K-drama news, written by the MovieWrld team.";
  const url = `${SITE_URL}${pageHref(current)}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    // Deeper pages only exist so Google can reach older posts; the posts themselves are what should rank
    robots: current > 1 ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, siteName: "MovieWrld", type: "website" },
  };
}

// Page numbers to show: always the first and last, plus a few around the current one
function pageWindow(current: number, total: number): (number | "gap")[] {
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("gap");
    result.push(p);
  });
  return result;
}

export default async function FeedPage({ searchParams }: PageProps) {
  const { page } = await searchParams;
  const current = parsePage(page);
  const from = (current - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data: news, count, error } = await supabase
    .from("news_feed")
    .select(
      "id, title, summary, image_url, cover_image, source_type, category, slug, published_at, is_exclusive, post_type",
      { count: "exact" }
    )
    .order("published_at", { ascending: false })
    .range(from, to);

  if (error) {
    return <div className="text-white text-center py-20">Error loading the feed.</div>;
  }

  const totalPages = Math.max(1, Math.ceil((count || 0) / PAGE_SIZE));
  if (current > totalPages) {
    notFound();
  }

  const numbers = pageWindow(current, totalPages);

  return (
    <main className="min-h-screen bg-black py-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-2">
          The Feed
        </h1>
        <p className="text-purple-300 mb-10 font-medium tracking-wide">
          Anime matchups, comparisons, and the latest headlines and release dates.
        </p>

        <NewsGrid items={news || []} />

        {/* Pagination (real links, so search engines can follow them) */}
        {totalPages > 1 && (
          <nav aria-label="Feed pages" className="mt-16 flex flex-wrap items-center justify-center gap-2">
            {current > 1 ? (
              <Link
                href={pageHref(current - 1)}
                rel="prev"
                className="px-4 py-2 rounded-lg bg-gray-900 border border-white/10 text-white font-bold text-sm hover:bg-purple-600 hover:border-purple-600 transition-all"
              >
                ← Newer
              </Link>
            ) : (
              <span className="px-4 py-2 rounded-lg bg-gray-900/50 border border-white/5 text-gray-600 font-bold text-sm">
                ← Newer
              </span>
            )}

            {numbers.map((item, index) =>
              item === "gap" ? (
                <span key={`gap-${index}`} className="px-2 text-gray-600">…</span>
              ) : (
                <Link
                  key={item}
                  href={pageHref(item)}
                  aria-current={item === current ? "page" : undefined}
                  className={`px-4 py-2 rounded-lg border text-sm font-bold transition-all ${
                    item === current
                      ? "bg-purple-600 border-purple-600 text-white"
                      : "bg-gray-900 border-white/10 text-gray-300 hover:bg-purple-600/30 hover:border-purple-500"
                  }`}
                >
                  {item}
                </Link>
              )
            )}

            {current < totalPages ? (
              <Link
                href={pageHref(current + 1)}
                rel="next"
                className="px-4 py-2 rounded-lg bg-gray-900 border border-white/10 text-white font-bold text-sm hover:bg-purple-600 hover:border-purple-600 transition-all"
              >
                Older →
              </Link>
            ) : (
              <span className="px-4 py-2 rounded-lg bg-gray-900/50 border border-white/5 text-gray-600 font-bold text-sm">
                Older →
              </span>
            )}
          </nav>
        )}
      </div>
    </main>
  );
}