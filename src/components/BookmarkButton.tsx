"use client";

import { useState, useEffect } from "react";

// We define what a saved item looks like
export interface SavedMedia {
  id: number;
  title: string;
  category: string;
  image: string;
  year: string;
}

const STORAGE_KEY = "mw_watchlist";

// A movie and a TV show can share the same TMDB id, so items are identified by
// kind ("movie" or "tv") plus id. Anime and K-Drama pages are both TV.
// Works for items you saved before this change too, since they already store category.
const kindOf = (category: string) => (category === "movies" ? "movie" : "tv");
const isSameItem = (a: SavedMedia, b: SavedMedia) =>
  a.id === b.id && kindOf(a.category) === kindOf(b.category);

function readWatchlist(): SavedMedia[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWatchlist(list: SavedMedia[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Storage blocked or full: nothing more we can do here
  }
}

export default function BookmarkButton({ media }: { media: SavedMedia }) {
  const [isSaved, setIsSaved] = useState(false);

  // 1. Check local storage on load to see if this is already saved
  useEffect(() => {
    const saved = readWatchlist();
    setIsSaved(saved.some((item) => isSameItem(item, media)));
  }, [media.id, media.category]);

  // 2. Handle adding/removing from the watchlist
  const toggleBookmark = () => {
    const saved = readWatchlist();
    const alreadySaved = saved.some((item) => isSameItem(item, media));

    const updated = alreadySaved
      ? saved.filter((item) => !isSameItem(item, media)) // Remove it
      : [...saved, media]; // Add it

    writeWatchlist(updated);
    setIsSaved(!alreadySaved);

    // Dispatch a custom event so the Navbar can update a badge if we want to add one later
    window.dispatchEvent(new Event("watchlistUpdated"));
  };

  return (
    <button 
      onClick={toggleBookmark}
      aria-pressed={isSaved}
      className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all ${
        isSaved 
          ? "bg-pink-600 text-white hover:bg-pink-700" 
          : "bg-white/10 text-gray-300 hover:bg-white/20"
      }`}
    >
      <svg className="w-5 h-5" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
      </svg>
      {isSaved ? "Saved" : "Watchlist"}
    </button>
  );
}