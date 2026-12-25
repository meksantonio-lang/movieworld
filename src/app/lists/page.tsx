import type { Metadata } from "next";
import Link from "next/link";
import { getListItems } from "@/lib/tmdb";
import { getAllLists, pickItems, GROUP_LABELS, GROUP_ORDER } from "@/lib/lists";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Best Anime, K-Drama & Movie Lists, Ranked | MovieWrld",
  description:
    "Ranked top 10 lists of the best anime, K-dramas and movies: all-time greats, this year's best, and hidden gems, updated automatically.",
  alternates: { canonical: `${SITE_URL}/lists` },
};

export default async function ListsPage() {
  const lists = getAllLists();

  // The #1 poster of each list is used as its thumbnail
  const thumbs = await Promise.all(
    lists.map(async (list) => {
      const results = await getListItems(list.endpoint, list.query);
      return pickItems(results, 1)[0]?.poster_path ?? null;
    })
  );
  const thumbBySlug = new Map(lists.map((list, i) => [list.slug, thumbs[i]]));

  return (
    <main className="min-h-screen bg-gray-950 px-4 md:px-8 py-16">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 uppercase tracking-widest">
          Top Lists
        </h1>
        <p className="text-gray-400 max-w-3xl leading-relaxed mb-12 pb-8 border-b border-white/10">
          Ranked top 10 lists of the best anime, K-dramas and movies: the all-time greats, this year&apos;s
          standouts and hidden gems. They update automatically as new ratings come in.
        </p>

        <div className="space-y-14">
          {GROUP_ORDER.map((group) => {
            const groupLists = lists.filter((list) => list.group === group);
            if (groupLists.length === 0) return null;

            return (
              <section key={group}>
                <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-6">
                  {GROUP_LABELS[group]}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {groupLists.map((list) => {
                    const poster = thumbBySlug.get(list.slug);
                    return (
                      <Link
                        key={list.slug}
                        href={`/lists/${list.slug}`}
                        className="group flex gap-5 bg-purple-950/30 border border-purple-900/50 hover:border-purple-500 rounded-xl p-4 transition-colors"
                      >
                        <div className="shrink-0 w-24 h-36 rounded-lg overflow-hidden bg-gray-900">
                          {poster ? (
                            <img
                              src={`https://image.tmdb.org/t/p/w342${poster}`}
                              alt=""
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-purple-700 font-black text-2xl">
                              10
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <h3 className="text-lg font-bold text-white leading-snug group-hover:text-pink-400 transition-colors">
                            {list.title}
                          </h3>
                          <p className="text-sm text-gray-400 mt-2 line-clamp-3">{list.description}</p>
                          <span className="mt-auto pt-3 text-xs font-bold uppercase tracking-widest text-pink-400">
                            See the list →
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}