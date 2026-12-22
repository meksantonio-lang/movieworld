// src/lib/seo.ts
export const SITE_URL = "https://moviewrld.com";
export const SITE_NAME = "MovieWrld";

export const CATEGORIES = ["movies", "anime", "kdrama"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  movies: "Movies",
  anime: "Anime",
  kdrama: "K-Drama",
};

export const isCategory = (value: string): value is Category =>
  (CATEGORIES as readonly string[]).includes(value);

export const typeOfCategory = (category: Category): "movie" | "tv" =>
  category === "movies" ? "movie" : "tv";

// Decides which category URL is the "official" one for a title, so the same show
// reachable at /anime/ID and /kdrama/ID only counts once in Google.
export function canonicalCategory(
  type: "movie" | "tv",
  details: any,
  requested: Category
): Category {
  if (type === "movie") return "movies";
  if (details?.original_language === "ko") return "kdrama";
  const isAnimation = Array.isArray(details?.genres) && details.genres.some((g: any) => g.id === 16);
  if (isAnimation) return "anime";
  return requested === "movies" ? "anime" : requested;
}

export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

// Shortens text for meta descriptions, cutting at a word boundary
export function truncate(text: string, max: number): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[\s,.;:!-]+$/, "")}…`;
}

// Safe way to put JSON-LD structured data in a page (stops "</script>" in text from breaking it)
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}