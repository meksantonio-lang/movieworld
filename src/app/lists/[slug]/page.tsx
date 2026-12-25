import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MediaCard from "@/components/MediaCard";
import { getListItems } from "@/lib/tmdb";
import { supabase } from "@/lib/supabaseClient";
import { getList, getAllLists, pickItems, GROUP_LABELS } from "@/lib/lists";
import { SITE_URL, jsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const list = getList(slug);

  if (!list) {
    return { title: "List Not Found | MovieWrld", robots: { index: false } };
  }

  const url = `${SITE_URL}/lists/${list.slug}`;
  return {
    title: `${list.title} | MovieWrld`,
    description: list.description,
    alternates: { canonical: url },
    openGraph: {
      title: list.title,
      description: list.description,
      url,
      siteName: "MovieWrld",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: list.title,
      description: list.description,
    },
  };
}

export default async function ListPage({ params }: PageProps) {
  const { slug } = await params;
  const list = getList(slug);
  if (!list) {
    notFound();
  }

  const results = await getListItems(list.endpoint, list.query);
  const items = pickItems(results);

  // Your editor's note for this list (if you've written one), and which titles you've reviewed yourself
  const [noteResult, reviewsResult] = await Promise.all([
    supabase.from("list_notes").select("note, updated_at").eq("slug", list.slug).maybeSingle(),
    items.length > 0
      ? supabase
          .from("admin_reviews")
          .select("media_id")
          .eq("media_type", list.mediaType)
          .in("media_id", items.map((item) => item.id))
      : Promise.resolve({ data: [] as { media_id: number }[] }),
  ]);

  const editorNote = noteResult.data;
  const reviewedIds = new Set<number>((reviewsResult.data || []).map((row) => Number(row.media_id)));

  const others = getAllLists().filter((other) => other.slug !== list.slug);
  // Lists from the same group first
  const moreLists = [
    ...others.filter((other) => other.group === list.group),
    ...others.filter((other) => other.group !== list.group),
  ].slice(0, 6);

  const pageUrl = `${SITE_URL}/lists/${list.slug}`;
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": list.title,
    "description": list.description,
    "url": pageUrl,
    "itemListOrder": "https://schema.org/ItemListOrderAscending",
    "numberOfItems": items.length,
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "url": `${SITE_URL}/${list.cardCategory}/${item.id}`,
      "name": item.title || item.name,
    })),
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Lists", "item": `${SITE_URL}/lists` },
      { "@type": "ListItem", "position": 3, "name": list.title, "item": pageUrl },
    ],
  };

  return (
    <main className="min-h-screen bg-gray-950 px-4 md:px-8 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(itemListSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs) }} />

      <div className="max-w-7xl mx-auto">
        <nav aria-label="Breadcrumb" className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-6">
          <Link href="/lists" className="hover:text-white transition-colors">Lists</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-400">{GROUP_LABELS[list.group]}</span>
        </nav>

        <h1 className="text-3xl md:text-5xl font-black text-white mb-4 uppercase tracking-wider leading-tight">
          {list.title}
        </h1>
        <p className="text-gray-300 max-w-3xl leading-relaxed text-lg mb-3">{list.intro}</p>
        <p className="text-xs text-gray-500 max-w-3xl mb-10">{list.rankedBy}</p>

        {/* Editor's note (written by you in /chisom/lists) */}
        {editorNote && (
          <section className="max-w-3xl mb-12 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-900/30 via-gray-900 to-gray-900 p-6 md:p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">✍️</span>
              <h2 className="text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 uppercase">
                Editor&apos;s note
              </h2>
            </div>
            <div className="text-gray-200 leading-relaxed whitespace-pre-line">{editorNote.note}</div>
            <p className="mt-5 text-xs text-gray-500">
              The Moviewrld team · Updated{" "}
              {new Date(editorNote.updated_at).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </section>
        )}

        <div className="mb-10 pb-8 border-b border-white/10" />

        {items.length === 0 ? (
          <p className="text-gray-400 py-12 text-center">
            We couldn&apos;t load this list right now. Please try again in a moment.
          </p>
        ) : (
          <ol className="grid gap-x-6 gap-y-10 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {items.map((m: any, index: number) => {
              const year = m.release_date
                ? m.release_date.slice(0, 4)
                : m.first_air_date
                ? m.first_air_date.slice(0, 4)
                : "";
              const poster = `https://image.tmdb.org/t/p/w500${m.poster_path}`;
              const rating = Number(m.vote_average) || 0;

              return (
                <li key={m.id} className="relative">
                  <MediaCard
                    id={m.id}
                    title={m.title || m.name}
                    category={list.cardCategory}
                    image={poster}
                    releaseYear={year}
                  />

                  {/* Rank number */}
                  <span
                    aria-label={`Number ${index + 1}`}
                    className="absolute top-2 left-2 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-purple-600 text-white font-black text-lg shadow-lg border border-white/20"
                  >
                    {index + 1}
                  </span>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold">
                    {rating > 0 && <span className="text-yellow-400">★ {rating.toFixed(1)}</span>}
                    {reviewedIds.has(m.id) && (
                      <span className="text-pink-400 uppercase tracking-widest">Moviewrld Review</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {/* More lists */}
        <section className="mt-20 pt-10 border-t border-white/10">
          <h2 className="text-xl font-black text-white uppercase tracking-wider mb-6">More lists</h2>
          <div className="flex flex-wrap gap-3">
            {moreLists.map((other) => (
              <Link
                key={other.slug}
                href={`/lists/${other.slug}`}
                className="px-4 py-2 rounded-full text-sm font-bold bg-gray-900 border border-white/10 text-gray-300 hover:text-white hover:border-purple-500 transition-colors"
              >
                {other.title}
              </Link>
            ))}
            <Link
              href="/lists"
              className="px-4 py-2 rounded-full text-sm font-bold bg-purple-600/20 border border-purple-500/40 text-purple-300 hover:text-white transition-colors"
            >
              All lists →
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}