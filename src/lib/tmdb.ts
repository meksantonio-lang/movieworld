// lib/tmdb.ts

const BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = process.env.TMDB_API_KEY;

const TIMEOUT_MS = 8000; // give up on a slow TMDB request after 8 seconds
const MAX_ATTEMPTS = 2;  // try once, then retry once for temporary failures

class TMDBError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "TMDBError";
    this.status = status;
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Base fetch function with built-in Next.js caching.
 * Caches data for 1 hour (3600 seconds) to make your site lightning fast
 * and prevent hitting TMDB rate limits.
 *
 * Adds a timeout and one automatic retry for temporary problems
 * (network/DNS hiccups, TMDB 5xx errors, rate limits). Throws a TMDBError
 * if it still fails. It never puts the API key into an error message.
 */
async function fetchTMDB(endpoint: string, queryParams: string = "") {
  if (!API_KEY) throw new TMDBError("Missing TMDB_API_KEY in .env.local");

  const url = `${BASE_URL}${endpoint}?api_key=${API_KEY}&language=en-US${queryParams}`;
  let lastError = new TMDBError(`TMDB request failed for ${endpoint}`);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let retryable = true;

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        next: { revalidate: 3600 },
      });

      if (response.ok) return await response.json();

      lastError = new TMDBError(
        `TMDB responded ${response.status} for ${endpoint}`,
        response.status
      );
      // A 404 or other client error won't change on retry; 5xx and 429 might
      retryable = response.status >= 500 || response.status === 429;
    } catch (error: any) {
      lastError = new TMDBError(
        `TMDB network error for ${endpoint}: ${error?.cause?.code || error?.name || "unknown"}`
      );
    }

    if (!retryable || attempt === MAX_ATTEMPTS) break;
    await sleep(400);
  }

  throw lastError;
}

/**
 * Same as fetchTMDB, but returns null instead of throwing.
 * Used for list/extra data so one TMDB hiccup can't crash a whole page.
 */
async function fetchTMDBOrNull(endpoint: string, queryParams: string = "") {
  try {
    return await fetchTMDB(endpoint, queryParams);
  } catch (error: any) {
    console.error("[TMDB]", error?.message || error);
    return null;
  }
}

// ==========================================
// HOMEPAGE GRID FETCHERS (Now with Pagination)
// ==========================================

export async function getTrendingMovies(page: number = 1) {
  const data = await fetchTMDBOrNull("/trending/movie/week", `&page=${page}`);
  return data?.results ?? [];
}

export async function getTrendingAnime(page: number = 1) {
  // Calculates a cutoff date 18 months in the past dynamically
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - 18);
  const formattedCutoff = cutoffDate.toISOString().split("T")[0];

  // Filters for recent Japanese animation with genuine audience traction
  const data = await fetchTMDBOrNull(
    "/discover/tv",
    `&with_original_language=ja&with_genres=16&first_air_date.gte=${formattedCutoff}&vote_count.gte=25&sort_by=popularity.desc&page=${page}`
  );
  return data?.results ?? [];
}

export async function getTrendingKDramas(page: number = 1) {
  // Calculates a cutoff date 18 months in the past dynamically
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - 18);
  const formattedCutoff = cutoffDate.toISOString().split("T")[0];

  // Enforces Korean language, Drama genre (18), recent air dates, and minimum votes to eliminate variety/talk shows
  const data = await fetchTMDBOrNull(
    "/discover/tv",
    `&with_original_language=ko&with_genres=18&without_genres=10767,10763&first_air_date.gte=${formattedCutoff}&vote_count.gte=15&sort_by=popularity.desc&page=${page}`
  );
  return data?.results ?? [];
}

// ==========================================
// RANKED LISTS (used by /lists)
// ==========================================

/**
 * Runs any TMDB list or discover query and returns the results,
 * or an empty list if TMDB can't be reached.
 */
export async function getListItems(endpoint: string, queryParams: string = "") {
  const data = await fetchTMDBOrNull(endpoint, queryParams);
  return data?.results ?? [];
}

// ==========================================
// INDIVIDUAL MEDIA PAGE FETCHERS
// ==========================================

/**
 * Returns null ONLY when TMDB says the title doesn't exist (404),
 * so the page can show a proper "not found".
 * For real outages (network down, TMDB errors) it throws, so visitors and
 * Google get an error instead of being told the page doesn't exist.
 */
export async function getMediaDetails(type: "movie" | "tv", id: string | number) {
  try {
    return await fetchTMDB(`/${type}/${id}`);
  } catch (error: any) {
    if (error?.status === 404) return null;
    console.error("[TMDB]", error?.message || error);
    throw error;
  }
}

export async function getMediaCast(type: "movie" | "tv", id: string | number) {
  const data = await fetchTMDBOrNull(`/${type}/${id}/credits`);
  return (data?.cast ?? []).slice(0, 10);
}

export async function getMediaTrailer(type: "movie" | "tv", id: string | number) {
  const data = await fetchTMDBOrNull(`/${type}/${id}/videos`);
  const trailer = (data?.results ?? []).find(
    (video: any) => video.site === "YouTube" && video.type === "Trailer" && video.official
  );

  return trailer ? trailer.key : null;
}

// ==========================================
// SEARCH ENGINE
// ==========================================

export async function searchMedia(query: string, page: number = 1) {
  const encodedQuery = encodeURIComponent(query);
  const data = await fetchTMDBOrNull("/search/multi", `&query=${encodedQuery}&page=${page}&include_adult=false`);

  return (data?.results ?? []).filter((item: any) => item.media_type === "movie" || item.media_type === "tv");
}

// ==========================================
// MOOD-BASED RECOMMENDATIONS
// ==========================================

export async function getMediaByMood(mood: string) {
  let genreIds = "";

  switch (mood.toLowerCase()) {
    case "happy":
      genreIds = "35,16,10751";
      break;
    case "sad":
      genreIds = "18,10752";
      break;
    case "scary":
      genreIds = "27,53,9648";
      break;
    case "romantic":
      genreIds = "10749";
      break;
    default:
      genreIds = "28,12";
  }

  const data = await fetchTMDBOrNull("/discover/movie", `&with_genres=${genreIds}&sort_by=popularity.desc&page=1`);
  return data?.results ?? [];
}

export async function getMediaWatchProviders(type: "movie" | "tv", id: number) {
  try {
    const apiKey = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
    const token = process.env.TMDB_ACCESS_TOKEN;

    if (!token && !apiKey) return null;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const url = token
      ? `${BASE_URL}/${type}/${id}/watch/providers`
      : `${BASE_URL}/${type}/${id}/watch/providers?api_key=${apiKey}`;

    // The headers are now actually sent (before, they were built but never passed to fetch)
    const res = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;

    const data = await res.json();
    return data.results || null;
  } catch (error: any) {
    console.error("Error fetching watch providers:", error?.name || error);
    return null;
  }
}