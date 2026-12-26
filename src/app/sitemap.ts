import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabaseClient";
import { getTrendingMovies, getTrendingAnime, getTrendingKDramas, getMediaDetails } from "@/lib/tmdb";
import { SITE_URL, canonicalCategory, type Category } from "@/lib/seo";
import { LIST_SLUGS } from "@/lib/lists";

// Rebuild the sitemap at most once an hour
export const revalidate = 3600;

const LIST_PAGES = [1, 2, 3]; // how many pages of each trending list to include

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [newsRes, reviewsRes, movieLists, animeLists, kdramaLists] = await Promise.all([
    supabase
      .from("news_feed")
      .select("slug, published_at, cover_image, image_url")
      .order("published_at", { ascending: false })
      .limit(5000),
    supabase.from("admin_reviews").select("media_id, media_type, created_at").limit(5000),
    Promise.all(LIST_PAGES.map((p) => getTrendingMovies(p))),
    Promise.all(LIST_PAGES.map((p) => getTrendingAnime(p))),
    Promise.all(LIST_PAGES.map((p) => getTrendingKDramas(p))),
  ]);

  // ---- Title pages (deduplicated, keeping the highest priority) ----
  const titles = new Map<string, MetadataRoute.Sitemap[number]>();
  const addTitle = (category: Category, id: number, priority: number, lastModified?: Date) => {
    const url = `${SITE_URL}/${category}/${id}`;
    const existing = titles.get(url);
    if (!existing || priority > (existing.priority ?? 0)) {
      titles.set(url, {
        url,
        lastModified: lastModified ?? existing?.lastModified,
        changeFrequency: "weekly",
        priority,
      });
    }
  };

  const tvCategoryById = new Map<number, Category>();
  movieLists.flat().forEach((m: any) => addTitle("movies", m.id, 0.5));
  animeLists.flat().forEach((m: any) => {
    tvCategoryById.set(m.id, "anime");
    addTitle("anime", m.id, 0.5);
  });
  kdramaLists.flat().forEach((m: any) => {
    tvCategoryById.set(m.id, "kdrama");
    addTitle("kdrama", m.id, 0.5);
  });

  // Titles you've reviewed are the most valuable pages, so they get top priority
  const needsLookup: any[] = [];
  for (const review of reviewsRes.data || []) {
    const when = review.created_at ? new Date(review.created_at) : undefined;
    if (review.media_type === "movie") {
      addTitle("movies", review.media_id, 0.9, when);
    } else {
      const known = tvCategoryById.get(review.media_id);
      if (known) addTitle(known, review.media_id, 0.9, when);
      else needsLookup.push(review);
    }
  }

  // TV reviews not in the trending lists: ask TMDB whether each is anime or K-drama
  const lookups = await Promise.allSettled(
    needsLookup.map(async (review) => {
      const details = await getMediaDetails("tv", review.media_id);
      return { review, details };
    })
  );
  for (const result of lookups) {
    if (result.status !== "fulfilled" || !result.value.details) continue;
    const { review, details } = result.value;
    const when = review.created_at ? new Date(review.created_at) : undefined;
    addTitle(canonicalCategory("tv", details, "anime"), review.media_id, 0.9, when);
  }

  // ---- Main pages ----
  const now = new Date();
  const staticUrls: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/feed`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/matchups`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/reviews`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/new`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/lists`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/movies`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/anime`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/kdrama`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  // ---- Ranked lists ----
  const listUrls: MetadataRoute.Sitemap = LIST_SLUGS.map((slug) => ({
    url: `${SITE_URL}/lists/${slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // ---- News articles, with their images so Google Images can find them ----
  const newsUrls: MetadataRoute.Sitemap = (newsRes.data || []).map((article) => {
    const image = article.cover_image || article.image_url;
    return {
      url: `${SITE_URL}/feed/${article.slug}`,
      lastModified: article.published_at ? new Date(article.published_at) : now,
      changeFrequency: "monthly",
      priority: 0.8,
      images: image && String(image).startsWith("http") ? [String(image)] : undefined,
    };
  });

  return [...staticUrls, ...listUrls, ...newsUrls, ...Array.from(titles.values())];
}