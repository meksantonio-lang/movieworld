// src/lib/lists.ts
export type ListGroup = "anime" | "kdrama" | "movies";

export const GROUP_LABELS: Record<ListGroup, string> = {
  anime: "Anime",
  kdrama: "K-Drama",
  movies: "Movies",
};
export const GROUP_ORDER: ListGroup[] = ["anime", "kdrama", "movies"];
export const LIST_SIZE = 10;

export type ListDefinition = {
  slug: string;
  group: ListGroup;
  mediaType: "movie" | "tv";
  cardCategory: "movies" | "anime" | "kdrama"; // decides where each title links to
  title: string;
  description: string;
  intro: string;
  rankedBy: string;
  endpoint: string; // TMDB endpoint
  query: string; // TMDB query string (starts with "&")
};

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

// Winter (Jan-Mar), Spring (Apr-Jun), Summer (Jul-Sep), Fall (Oct-Dec)
function currentSeason(now: Date) {
  const names = ["Winter", "Spring", "Summer", "Fall"];
  const year = now.getUTCFullYear();
  const index = Math.floor(now.getUTCMonth() / 3);
  const start = new Date(Date.UTC(year, index * 3, 1));
  const end = new Date(Date.UTC(year, index * 3 + 3, 0));
  return { name: names[index], year, start: iso(start), end: iso(end) };
}

// "This year" lists use the previous year during January and February, so they never look empty
function yearWindow(now: Date) {
  const thisYear = now.getUTCFullYear();
  const year = now.getUTCMonth() < 2 ? thisYear - 1 : thisYear;
  return {
    year,
    start: `${year}-01-01`,
    end: year === thisYear ? iso(now) : `${year}-12-31`,
  };
}

const KDRAMA_BASE = "&with_original_language=ko&without_genres=10767,10763";
const ANIME_BASE = "&with_original_language=ja&with_genres=16";

export function getAllLists(now: Date = new Date()): ListDefinition[] {
  const season = currentSeason(now);
  const yr = yearWindow(now);

  return [
    // ---------- ANIME ----------
    {
      slug: "top-anime-this-season",
      group: "anime",
      mediaType: "tv",
      cardCategory: "anime",
      title: `Top 10 Anime of ${season.name} ${season.year}`,
      description: `The 10 most popular anime airing in ${season.name} ${season.year}, with ratings, trailers and where to watch them.`,
      intro: `Looking for something to watch this ${season.name.toLowerCase()}? These are the anime everyone is talking about right now. Open any title for its trailer, cast, ratings and where to stream it.`,
      rankedBy: `Ranked by current popularity among anime airing in ${season.name} ${season.year}. Updated automatically.`,
      endpoint: "/discover/tv",
      query: `${ANIME_BASE}&air_date.gte=${season.start}&air_date.lte=${season.end}&sort_by=popularity.desc&vote_count.gte=3&page=1`,
    },
    {
      slug: "best-anime-of-all-time",
      group: "anime",
      mediaType: "tv",
      cardCategory: "anime",
      title: "10 Best Anime of All Time (Ranked by Rating)",
      description:
        "The highest-rated anime series of all time according to viewer ratings, with trailers, cast and where to watch.",
      intro:
        "If you only watch a handful of anime in your life, start here. These are the series viewers rate the highest, from all eras.",
      rankedBy: "Ranked by TMDB user rating among anime with at least 500 votes. Updated automatically.",
      endpoint: "/discover/tv",
      query: `${ANIME_BASE}&sort_by=vote_average.desc&vote_count.gte=500&page=1`,
    },
    {
      slug: "hidden-gem-anime",
      group: "anime",
      mediaType: "tv",
      cardCategory: "anime",
      title: "10 Hidden Gem Anime You Probably Haven't Watched",
      description:
        "Highly rated anime that haven't blown up yet: great series with small audiences, worth adding to your list.",
      intro:
        "These anime are rated highly by the people who have seen them, but far fewer people have. If you've run out of big names to watch, this is where to look next.",
      rankedBy:
        "Ranked by TMDB user rating among anime rated 7.5 or higher with between 100 and 700 votes. Updated automatically.",
      endpoint: "/discover/tv",
      query: `${ANIME_BASE}&sort_by=vote_average.desc&vote_average.gte=7.5&vote_count.gte=100&vote_count.lte=700&page=1`,
    },
    {
      slug: "best-anime-movies",
      group: "anime",
      mediaType: "movie",
      cardCategory: "movies",
      title: "10 Best Anime Movies of All Time",
      description:
        "The highest-rated anime movies ever made, ranked by viewer ratings, with trailers and where to stream them.",
      intro:
        "No time for a 50-episode series? These anime films tell a complete story in about two hours, and they are some of the best-loved movies in any genre.",
      rankedBy: "Ranked by TMDB user rating among Japanese animated films with at least 400 votes. Updated automatically.",
      endpoint: "/discover/movie",
      query: `${ANIME_BASE}&sort_by=vote_average.desc&vote_count.gte=400&page=1`,
    },

    // ---------- K-DRAMA ----------
    {
      slug: "best-kdramas-of-all-time",
      group: "kdrama",
      mediaType: "tv",
      cardCategory: "kdrama",
      title: "10 Best K-Dramas of All Time (Ranked by Rating)",
      description:
        "The highest-rated Korean dramas of all time, ranked by viewer ratings, with trailers, cast and where to watch.",
      intro:
        "New to Korean dramas, or looking for the next one to binge? These are the K-dramas viewers rate the highest.",
      rankedBy: "Ranked by TMDB user rating among Korean dramas with at least 200 votes. Updated automatically.",
      endpoint: "/discover/tv",
      query: `${KDRAMA_BASE}&with_genres=18&sort_by=vote_average.desc&vote_count.gte=200&page=1`,
    },
    {
      slug: "best-kdramas-this-year",
      group: "kdrama",
      mediaType: "tv",
      cardCategory: "kdrama",
      title: `10 Best K-Dramas of ${yr.year}`,
      description: `The best-rated Korean dramas of ${yr.year} so far, with ratings, trailers and where to watch them.`,
      intro: `The Korean dramas that viewers loved most in ${yr.year}. Open a title for its trailer, cast, ratings and where to stream it.`,
      rankedBy: `Ranked by TMDB user rating among Korean dramas that premiered in ${yr.year} and have at least 30 votes. Updated automatically.`,
      endpoint: "/discover/tv",
      query: `${KDRAMA_BASE}&with_genres=18&first_air_date.gte=${yr.start}&first_air_date.lte=${yr.end}&sort_by=vote_average.desc&vote_count.gte=30&page=1`,
    },
    {
      slug: "best-romance-kdramas",
      group: "kdrama",
      mediaType: "tv",
      cardCategory: "kdrama",
      title: "10 Best Romance K-Dramas of All Time",
      description:
        "The best Korean romance dramas, ranked by viewer ratings, with trailers, cast and where to watch.",
      intro:
        "Love stories are what K-dramas do best. These are the highest-rated romances, from slow burns to big-feelings melodramas.",
      rankedBy: "Ranked by TMDB user rating among Korean romance dramas with at least 100 votes. Updated automatically.",
      endpoint: "/discover/tv",
      query: `${KDRAMA_BASE}&with_genres=18,10749&sort_by=vote_average.desc&vote_count.gte=100&page=1`,
    },

    // ---------- MOVIES ----------
    {
      slug: "best-movies-of-all-time",
      group: "movies",
      mediaType: "movie",
      cardCategory: "movies",
      title: "10 Best Movies of All Time (Ranked by Rating)",
      description:
        "The highest-rated movies of all time according to viewer ratings, with trailers, cast and where to stream them.",
      intro:
        "The films audiences rate the highest, across every era and genre. If you haven't seen them all, you know where to start.",
      rankedBy: "Ranked by TMDB user rating among movies with a large number of votes. Updated automatically.",
      endpoint: "/movie/top_rated",
      query: "&page=1",
    },
    {
      slug: "best-movies-this-year",
      group: "movies",
      mediaType: "movie",
      cardCategory: "movies",
      title: `10 Best Movies of ${yr.year}`,
      description: `The best-rated movies released in ${yr.year} so far, with ratings, trailers and where to watch them.`,
      intro: `The movies that viewers rated highest in ${yr.year}. Open a title for its trailer, cast, ratings and where to stream it.`,
      rankedBy: `Ranked by TMDB user rating among movies released in ${yr.year} with at least 300 votes. Updated automatically.`,
      endpoint: "/discover/movie",
      query: `&primary_release_date.gte=${yr.start}&primary_release_date.lte=${yr.end}&sort_by=vote_average.desc&vote_count.gte=300&page=1`,
    },
    {
      slug: "hidden-gem-movies",
      group: "movies",
      mediaType: "movie",
      cardCategory: "movies",
      title: "10 Hidden Gem Movies Worth Watching",
      description:
        "Highly rated movies that many people missed: great films with smaller audiences, ranked by viewer ratings.",
      intro:
        "Not every great movie becomes a blockbuster. These films are rated highly by the people who found them, and they're easy to miss.",
      rankedBy:
        "Ranked by TMDB user rating among movies rated 7.3 or higher with between 500 and 2,500 votes. Updated automatically.",
      endpoint: "/discover/movie",
      query: "&sort_by=vote_average.desc&vote_average.gte=7.3&vote_count.gte=500&vote_count.lte=2500&page=1",
    },
  ];
}

export function getList(slug: string, now: Date = new Date()): ListDefinition | undefined {
  return getAllLists(now).find((list) => list.slug === slug);
}

// Keeps titles that have a poster, removes duplicates, and returns the top `size`
export function pickItems(results: any[], size: number = LIST_SIZE): any[] {
  const seen = new Set<number>();
  const picked: any[] = [];
  for (const item of results || []) {
    if (!item?.id || !item.poster_path || seen.has(item.id)) continue;
    seen.add(item.id);
    picked.push(item);
    if (picked.length === size) break;
  }
  return picked;
}

// Slugs never change with the date, so these are safe to use in the sitemap
export const LIST_SLUGS: string[] = getAllLists().map((list) => list.slug);