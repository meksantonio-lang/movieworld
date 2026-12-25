// src/lib/thisweek.ts
import { getListItems } from "@/lib/tmdb";
import { pickItems } from "@/lib/lists";
import { SITE_URL } from "@/lib/seo";

export type WeekSection = {
  key: "new-movies" | "coming-soon" | "anime" | "kdrama";
  title: string;
  blurb: string;
  category: "movies" | "anime" | "kdrama";
  items: any[];
};

const DAY = 24 * 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

export function getWeekWindows(now: Date = new Date()) {
  return {
    today: iso(now),
    tomorrow: iso(new Date(now.getTime() + DAY)),
    weekAgo: iso(new Date(now.getTime() - 7 * DAY)),
    weekAhead: iso(new Date(now.getTime() + 7 * DAY)),
    twoWeeksAhead: iso(new Date(now.getTime() + 14 * DAY)),
  };
}

// Everything that's new or airing right now, straight from TMDB (so it updates itself)
export async function getThisWeek(size: number = 8, now: Date = new Date()): Promise<WeekSection[]> {
  const w = getWeekWindows(now);

  const [newMovies, comingSoon, anime, kdrama] = await Promise.all([
    getListItems(
      "/discover/movie",
      `&primary_release_date.gte=${w.weekAgo}&primary_release_date.lte=${w.today}&sort_by=popularity.desc&page=1`
    ),
    getListItems(
      "/discover/movie",
      `&primary_release_date.gte=${w.tomorrow}&primary_release_date.lte=${w.twoWeeksAhead}&sort_by=popularity.desc&page=1`
    ),
    getListItems(
      "/discover/tv",
      `&with_original_language=ja&with_genres=16&air_date.gte=${w.weekAgo}&air_date.lte=${w.weekAhead}&sort_by=popularity.desc&page=1`
    ),
    getListItems(
      "/discover/tv",
      `&with_original_language=ko&with_genres=18&without_genres=10767,10763&air_date.gte=${w.weekAgo}&air_date.lte=${w.weekAhead}&sort_by=popularity.desc&page=1`
    ),
  ]);

  return [
    {
      key: "new-movies",
      title: "New movies this week",
      blurb: "Released in the last 7 days.",
      category: "movies",
      items: pickItems(newMovies, size),
    },
    {
      key: "coming-soon",
      title: "Coming soon",
      blurb: "Movies arriving in the next two weeks.",
      category: "movies",
      items: pickItems(comingSoon, size),
    },
    {
      key: "anime",
      title: "Anime airing this week",
      blurb: "Series with episodes airing right now.",
      category: "anime",
      items: pickItems(anime, size),
    },
    {
      key: "kdrama",
      title: "K-Dramas airing this week",
      blurb: "Korean dramas with episodes airing right now.",
      category: "kdrama",
      items: pickItems(kdrama, size),
    },
  ];
}

// ---------- Newsletter text ----------

const yearOf = (m: any) => (m.release_date || m.first_air_date || "").slice(0, 4);
// Square brackets would break a Markdown link, so swap them for parentheses
const safe = (text: string) => (text || "").replace(/\[/g, "(").replace(/\]/g, ")");

type PostForNewsletter = { title: string; slug: string; summary: string | null };

// Builds the weekly issue as Markdown, ready to paste into Buttondown
export function buildNewsletterMarkdown(posts: PostForNewsletter[], sections: WeekSection[]): string {
  const lines: string[] = [];
  lines.push("Hey! Here's what's new on Moviewrld this week.", "");

  if (posts.length > 0) {
    lines.push("## From the Moviewrld team", "");
    for (const post of posts) {
      const summary = post.summary ? ` — ${safe(post.summary)}` : "";
      lines.push(`- [${safe(post.title)}](${SITE_URL}/feed/${post.slug})${summary}`);
    }
    lines.push("");
  }

  const withItems = sections.filter((section) => section.items.length > 0);
  if (withItems.length > 0) {
    lines.push("## New this week", "");
    for (const section of withItems) {
      lines.push(`### ${section.title}`, "");
      for (const m of section.items.slice(0, 5)) {
        const name = safe(m.title || m.name);
        const year = yearOf(m);
        const rating = Number(m.vote_average) || 0;
        lines.push(
          `- [${name}${year ? ` (${year})` : ""}](${SITE_URL}/${section.category}/${m.id})${
            rating > 0 ? ` ★ ${rating.toFixed(1)}` : ""
          }`
        );
      }
      lines.push("");
    }
    lines.push(`See everything that's new: ${SITE_URL}/new`, "");
  }

  lines.push("Thanks for reading,", "The Moviewrld team");
  return lines.join("\n");
}