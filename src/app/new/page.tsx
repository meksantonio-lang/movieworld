import type { Metadata } from "next";
import Link from "next/link";
import MediaCard from "@/components/MediaCard";
import NewsletterSignup from "@/components/NewsletterSignup";
import { getThisWeek } from "@/lib/thisweek";
import { supabase } from "@/lib/supabaseClient";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New This Week: New Movies, Anime & K-Dramas | MovieWrld",
  description:
    "What's new this week: movies out now and coming soon, plus the anime and K-dramas airing right now, alongside our latest reviews and matchups.",
  alternates: { canonical: `${SITE_URL}/new` },
};

const yearOf = (m: any) => (m.release_date || m.first_air_date || "").slice(0, 4);

export default async function NewThisWeekPage() {
  const [sections, postsResult] = await Promise.all([
    getThisWeek(10),
    supabase
      .from("news_feed")
      .select("id, slug, title, summary, cover_image, image_url, post_type")
      .order("published_at", { ascending: false })
      .limit(4),
  ]);

  const posts = postsResult.data || [];
  const visibleSections = sections.filter((section) => section.items.length > 0);
  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <main className="min-h-screen bg-gray-950 px-4 md:px-8 py-16">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 uppercase tracking-widest">
          New This Week
        </h1>
        <p className="text-gray-400 max-w-3xl leading-relaxed mb-2">
          What&apos;s out now, what&apos;s coming soon, and which anime and K-dramas have new episodes right now,
          alongside our latest reviews, matchups and scoops.
        </p>
        <p className="text-xs text-gray-500 mb-12 pb-8 border-b border-white/10">Updated automatically · {today}</p>

        {/* Latest from Moviewrld */}
        {posts.length > 0 && (
          <section className="mb-14">
            <div className="flex items-end justify-between mb-6">
              <h2 className="text-2xl font-black text-white uppercase tracking-wider">From the Moviewrld team</h2>
              <Link href="/feed" className="text-sm font-bold text-purple-400 hover:text-pink-400 transition-colors uppercase tracking-wider">
                The Feed &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {posts.map((post) => {
                const image = post.cover_image || post.image_url;
                const badge =
                  post.post_type === "matchup" ? "Matchup" : post.post_type === "comparison" ? "Comparison" : null;
                return (
                  <Link
                    key={post.id}
                    href={`/feed/${post.slug}`}
                    className="group flex flex-col bg-purple-950/30 rounded-xl overflow-hidden border border-purple-900/50 hover:border-purple-500 transition-colors"
                  >
                    <div className="relative h-40 w-full bg-gray-900 overflow-hidden">
                      {image ? (
                        <img
                          src={image}
                          alt={post.title}
                          loading="lazy"
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="flex items-center justify-center w-full h-full text-purple-700 font-black uppercase tracking-widest">
                          MovieWrld
                        </div>
                      )}
                      {badge && (
                        <span
                          className={`absolute top-3 left-3 ${post.post_type === "matchup" ? "bg-orange-600" : "bg-sky-600"} text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider`}
                        >
                          {badge}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="text-white font-bold leading-snug group-hover:text-pink-400 transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Release sections */}
        {visibleSections.length === 0 ? (
          <p className="text-gray-400 py-12 text-center">
            We couldn&apos;t load this week&apos;s releases right now. Please try again in a moment.
          </p>
        ) : (
          <div className="space-y-14">
            {visibleSections.map((section) => (
              <section key={section.key}>
                <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-1">{section.title}</h2>
                <p className="text-sm text-gray-500 mb-6">{section.blurb}</p>
                <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {section.items.map((m: any) => (
                    <MediaCard
                      key={m.id}
                      id={m.id}
                      title={m.title || m.name}
                      category={section.category}
                      image={`https://image.tmdb.org/t/p/w500${m.poster_path}`}
                      releaseYear={yearOf(m)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-20">
          <NewsletterSignup />
        </div>
      </div>
    </main>
  );
}