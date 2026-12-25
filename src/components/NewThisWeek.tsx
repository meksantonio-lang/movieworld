import Link from "next/link";
import MediaCard from "@/components/MediaCard";
import { getThisWeek } from "@/lib/thisweek";

const yearOf = (m: any) => (m.release_date || m.first_air_date || "").slice(0, 4);

export default async function NewThisWeek() {
  const sections = await getThisWeek(6);
  const take = (key: string, count: number) =>
    (sections.find((section) => section.key === key)?.items ?? []).slice(0, count);

  // Two from each of: new movies, anime airing, K-dramas airing
  const cards = [
    ...take("new-movies", 2).map((m) => ({ m, category: "movies", label: "New movie" })),
    ...take("anime", 2).map((m) => ({ m, category: "anime", label: "Anime airing now" })),
    ...take("kdrama", 2).map((m) => ({ m, category: "kdrama", label: "K-Drama airing now" })),
  ];

  if (cards.length === 0) return null;

  return (
    <section className="w-full max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter">New This Week</h2>
          <p className="text-pink-400 font-medium tracking-wide mt-1">Fresh releases and shows airing right now</p>
        </div>
        <Link
          href="/new"
          className="text-sm font-bold text-purple-400 hover:text-pink-400 transition-colors uppercase tracking-wider"
        >
          See Everything &rarr;
        </Link>
      </div>

      <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map(({ m, category, label }) => (
          <div key={`${category}-${m.id}`}>
            <MediaCard
              id={m.id}
              title={m.title || m.name}
              category={category}
              image={`https://image.tmdb.org/t/p/w500${m.poster_path}`}
              releaseYear={yearOf(m)}
            />
            <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-pink-400">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}