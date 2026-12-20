import type { Metadata } from "next";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { getSides, votePercents } from "@/lib/matchups";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Anime Matchups & Which-to-Watch Comparisons | MovieWrld",
  description:
    "Who would win? Vote on anime character matchups and see which series is worth your time in our head-to-head comparisons.",
  alternates: { canonical: "https://moviewrld.com/matchups" },
};

type PageProps = {
  searchParams: Promise<{ type?: string }>;
};

const TABS = [
  { key: "all", label: "All", href: "/matchups" },
  { key: "matchup", label: "Matchups", href: "/matchups?type=matchup" },
  { key: "comparison", label: "Comparisons", href: "/matchups?type=comparison" },
];

export default async function MatchupsPage({ searchParams }: PageProps) {
  const { type } = await searchParams;
  const active = type === "matchup" || type === "comparison" ? type : "all";
  const types = active === "all" ? ["matchup", "comparison"] : [active];

  const { data: posts } = await supabase
    .from("news_feed")
    .select("id, slug, title, summary, cover_image, image_url, post_type, side_a, side_b, published_at")
    .in("post_type", types)
    .order("published_at", { ascending: false })
    .limit(48);

  const list = posts || [];

  // Vote totals for every card in one request
  const totals: Record<string, { a: number; b: number }> = {};
  if (list.length > 0) {
    const { data: voteRows } = await supabase.rpc("get_matchup_totals", {
      p_slugs: list.map((post) => post.slug),
    });
    for (const row of voteRows || []) {
      totals[row.news_slug] = { a: Number(row.votes_a) || 0, b: Number(row.votes_b) || 0 };
    }
  }

  return (
    <main className="min-h-screen bg-black py-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-2">
          Matchups &amp; Comparisons
        </h1>
        <p className="text-purple-300 mb-8 font-medium tracking-wide max-w-2xl">
          Who wins the fight? Which series is worth your time? Read the breakdown, then cast your vote.
        </p>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest border transition-colors ${
                active === tab.key
                  ? "bg-pink-600 border-pink-500 text-white"
                  : "bg-gray-900 border-white/10 text-gray-400 hover:text-white hover:border-white/30"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="text-gray-500 italic py-12">No matchups yet. Check back soon!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {list.map((post) => {
              const sides = getSides(post);
              const image = post.cover_image || post.image_url;
              const counts = totals[post.slug] || { a: 0, b: 0 };
              const { a: pctA, b: pctB, total } = votePercents(counts.a, counts.b);
              const isMatchup = post.post_type === "matchup";

              return (
                <Link
                  key={post.id}
                  href={`/feed/${post.slug}`}
                  className="group flex flex-col bg-purple-950/30 rounded-xl overflow-hidden border border-purple-900/50 hover:border-purple-500 transition-colors"
                >
                  <div className="relative h-56 w-full bg-gray-900 overflow-hidden">
                    {image ? (
                      <img
                        src={image}
                        alt={post.title}
                        loading="lazy"
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full text-purple-700 font-black text-xl uppercase tracking-widest">
                        MovieWrld
                      </div>
                    )}
                    <div
                      className={`absolute top-3 left-3 ${isMatchup ? "bg-orange-600" : "bg-sky-600"} text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg`}
                    >
                      {isMatchup ? "Matchup" : "Comparison"}
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-grow">
                    <h2 className="text-xl font-bold text-white leading-tight mb-3 group-hover:text-pink-400 transition-colors line-clamp-2">
                      {post.title}
                    </h2>

                    {/* Live vote bar */}
                    {sides && total > 0 ? (
                      <div className="mt-auto">
                        <div className="flex h-2 rounded-full overflow-hidden bg-gray-800 mb-2">
                          <div className="bg-orange-500" style={{ width: `${pctA}%` }} />
                          <div className="bg-sky-500 flex-grow" />
                        </div>
                        <div className="flex justify-between text-[11px] font-bold text-gray-400 gap-3">
                          <span className="truncate">{sides.a} {pctA}%</span>
                          <span className="truncate text-right">{pctB}% {sides.b}</span>
                        </div>
                        <p className="text-[10px] text-gray-600 uppercase tracking-widest font-bold mt-2">
                          {total} {total === 1 ? "vote" : "votes"}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-auto text-xs font-bold uppercase tracking-widest text-pink-400">
                        {sides ? "Be the first to vote →" : "Read & vote →"}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}