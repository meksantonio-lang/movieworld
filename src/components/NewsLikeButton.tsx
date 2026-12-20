"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

// Gets (or creates) a unique device ID. Falls back to a temporary one if storage is blocked.
function getSessionId(): string {
  try {
    let id = localStorage.getItem("mw_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("mw_session_id", id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export default function NewsLikeButton({ slug }: { slug: string }) {
  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchLikes = async (session: string) => {
    // 1. Count all likes for this article
    const { count } = await supabase
      .from("news_likes")
      .select("*", { count: "exact", head: true })
      .eq("news_slug", slug);

    setLikeCount(count || 0);

    // 2. Check if THIS device already liked it
    const { data } = await supabase
      .from("news_likes")
      .select("id")
      .eq("news_slug", slug)
      .eq("session_id", session)
      .maybeSingle();

    setIsLiked(!!data);
    setIsLoading(false);
  };

  useEffect(() => {
    const id = getSessionId();
    setSessionId(id);
    fetchLikes(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleToggleLike = async () => {
    if (!sessionId || isLoading || isSaving) return;

    const nextLiked = !isLiked;

    // Optimistic UI update (makes the button feel instantly responsive)
    setIsLiked(nextLiked);
    setLikeCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    setIsSaving(true);
    const { error } = await supabase.rpc("set_news_like", {
      p_slug: slug,
      p_session_id: sessionId,
      p_liked: nextLiked,
    });

    if (error) {
      console.error("Failed to save like:", error);
      // Put the button back to what the database really says
      await fetchLikes(sessionId);
    }
    setIsSaving(false);
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleToggleLike}
        disabled={isLoading}
        aria-pressed={isLiked}
        aria-label={isLiked ? "Unlike this article" : "Like this article"}
        className={`group flex items-center justify-center w-12 h-12 rounded-full border transition-all duration-300 ${
          isLiked 
            ? "bg-pink-600 border-pink-500 shadow-[0_0_15px_rgba(219,39,119,0.5)]" 
            : "bg-gray-900/50 border-white/10 hover:border-pink-500 hover:bg-purple-900/30"
        }`}
      >
        <svg 
          className={`w-6 h-6 transition-transform duration-300 ${isLiked ? "text-white scale-110" : "text-gray-400 group-hover:text-pink-400 group-hover:scale-110"}`} 
          fill={isLiked ? "currentColor" : "none"} 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={isLiked ? "0" : "2"} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
      <span className="text-gray-400 font-bold text-lg">
        {likeCount} {likeCount === 1 ? 'Like' : 'Likes'}
      </span>
    </div>
  );
}