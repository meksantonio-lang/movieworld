import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

interface RelatedScoopsProps {
  mediaId: number;
  mediaType: "movie" | "tv";
}

export default async function RelatedScoops({ mediaId, mediaType }: RelatedScoopsProps) {
  // Matches on BOTH type and id (stored as e.g. "movie:1429"), because a movie
  // and a TV show can share the same TMDB id.
  const { data: scoops, error } = await supabase
    .from("news_feed")
    .select("id, slug, title, image_url, cover_image, published_at")
    .contains("related_media", [`${mediaType}:${mediaId}`])
    .order("published_at", { ascending: false })
    .limit(3);

  if (error) {
    console.error("RelatedScoops query failed:", error.message);
  }

  // If there are no related scoops, the component renders nothing, keeping the UI clean
  if (error || !scoops || scoops.length === 0) {
    return null;
  }

  return (
    <div className="mt-16">
      <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
        <span className="text-2xl">🔥</span>
        <h3 className="text-2xl font-bold text-white uppercase tracking-widest">
          Related Editorials
        </h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {scoops.map((scoop) => {
          // Use cover_image if available, just like your article page does
          const displayImage = scoop.cover_image || scoop.image_url;
          
          return (
            <Link 
              key={scoop.id} 
              href={`/feed/${scoop.slug}`} 
              className="group block bg-gray-900 rounded-2xl overflow-hidden border border-white/5 hover:border-purple-500/50 transition-all shadow-lg hover:shadow-purple-900/20"
            >
              <div className="aspect-video w-full overflow-hidden bg-gray-800">
                {displayImage ? (
                  <img 
                    src={displayImage} 
                    alt={scoop.title} 
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600 font-bold uppercase tracking-widest text-xs">
                    Moviewrld Scoop
                  </div>
                )}
              </div>
              <div className="p-5">
                <span className="text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-2 block">
                  {new Date(scoop.published_at).toLocaleDateString()}
                </span>
                <h4 className="text-white font-bold leading-snug group-hover:text-purple-400 transition-colors line-clamp-2">
                  {scoop.title}
                </h4>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}