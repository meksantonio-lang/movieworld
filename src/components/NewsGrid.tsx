import Link from "next/link";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  image_url: string;
  cover_image: string;
  source_type: string;
  category: string;
  slug: string;
  published_at: string;
  is_exclusive: boolean;
  post_type: string;
}

type PostType = "matchup" | "comparison" | "news";

const BADGE_STYLES: Record<PostType, string> = {
  matchup: "bg-orange-600",
  comparison: "bg-sky-600",
  news: "bg-pink-600",
};

export default function NewsGrid({ items }: { items: NewsItem[] }) {
  if (items.length === 0) {
    return <p className="text-gray-500 italic py-12">No posts yet. Check back soon!</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {items.map((item) => {
        // Smart fallback: Cover Image first, then API Image, then nothing
        const displayImage = item.cover_image || item.image_url;
        const postType: PostType =
          item.post_type === "matchup" || item.post_type === "comparison" ? item.post_type : "news";

        // Top-left badge: Matchup / Comparison, otherwise the category
        const badgeLabel =
          postType === "matchup" ? "Matchup" : postType === "comparison" ? "Comparison" : item.category;

        return (
          <Link
            href={`/feed/${item.slug}`}
            key={item.id}
            className="group flex flex-col bg-purple-950/30 rounded-xl overflow-hidden border border-purple-900/50 hover:border-purple-500 transition-colors"
          >
            {/* Image Container */}
            <div className="relative h-56 w-full bg-gray-900 overflow-hidden">
              {displayImage ? (
                <img
                  src={displayImage}
                  alt={item.title}
                  loading="lazy"
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full text-purple-700 font-black text-xl uppercase tracking-widest">
                  MovieWrld
                </div>
              )}
              <div
                className={`absolute top-3 left-3 ${BADGE_STYLES[postType]} text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg`}
              >
                {badgeLabel}
              </div>
            </div>

            {/* Text Content */}
            <div className="p-5 flex flex-col flex-grow">
              <h2 className="text-xl font-bold text-white leading-tight mb-3 group-hover:text-pink-400 transition-colors line-clamp-2">
                {item.title}
              </h2>
              <p className="text-sm text-gray-400 line-clamp-3 mb-4 flex-grow">{item.summary}</p>
              <div className="flex justify-between items-center text-xs text-purple-400 font-medium">
                <span>
                  {new Date(item.published_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>

                {/* "Exclusive Scoop" shows only when you tick Exclusive in the dashboard.
                    Otherwise matchups & comparisons show their category here. */}
                {item.is_exclusive ? (
                  <span className="text-pink-500 font-bold uppercase tracking-wider text-[10px]">
                    Exclusive Scoop
                  </span>
                ) : (
                  postType !== "news" && (
                    <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                      {item.category}
                    </span>
                  )
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}