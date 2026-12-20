import { cookies, headers } from "next/headers";
import { getMediaWatchProviders } from "@/lib/tmdb";
import WhereToWatchClient, { type ProviderInfo, type RegionData } from "./WhereToWatchClient";

const AMAZON_TAG = "moviewrld-20";
// Your Amazon tag only earns on the US store, so the Amazon button is limited to these countries
const AMAZON_COUNTRIES = ["US"];

// Keeps only what the page needs from TMDB's provider data, best-known services first
function shapeProviders(list: any): ProviderInfo[] {
  if (!Array.isArray(list)) return [];
  return [...list]
    .sort((a, b) => (a.display_priority ?? 999) - (b.display_priority ?? 999))
    .map((p) => ({
      id: p.provider_id,
      name: p.provider_name,
      logo: p.logo_path || null,
    }));
}

const isCountryCode = (value?: string | null): value is string =>
  !!value && /^[A-Z]{2}$/.test(value) && value !== "XX";

export default async function WhereToWatch({ 
  id,
  mediaType = "movie",
  movieTitle, 
  releaseYear, 
  topActor 
}: { 
  id?: string | number; 
  mediaType?: "movie" | "tv";
  movieTitle: string;
  releaseYear?: string;
  topActor?: string;
}) {
  const preciseQuery = [movieTitle, releaseYear, topActor].filter(Boolean).join(" ");
  const searchKeyword = encodeURIComponent(preciseQuery);
  const amazonUrl = `https://www.amazon.com/s?k=${searchKeyword}&i=instant-video&tag=${AMAZON_TAG}`;

  // 1. Streaming availability for every country TMDB knows about
  const raw: Record<string, any> | null = id
    ? await getMediaWatchProviders(mediaType, Number(id))
    : null;

  const regions: Record<string, RegionData> = {};
  for (const [code, info] of Object.entries(raw || {})) {
    const region: RegionData = {
      link: (info as any)?.link || null,
      flatrate: shapeProviders((info as any)?.flatrate),
      free: shapeProviders((info as any)?.free),
      ads: shapeProviders((info as any)?.ads),
      rent: shapeProviders((info as any)?.rent),
      buy: shapeProviders((info as any)?.buy),
    };
    const total =
      region.flatrate.length + region.free.length + region.ads.length + region.rent.length + region.buy.length;
    if (total > 0) regions[code] = region;
  }

  // 2. Work out the visitor's country: their saved choice first, then where they are
  const cookieStore = await cookies();
  const headerStore = await headers();
  const savedRaw = cookieStore.get("mw_country")?.value?.toUpperCase();
  const detectedRaw = (
    headerStore.get("x-vercel-ip-country") ||
    headerStore.get("cf-ipcountry") ||
    ""
  ).toUpperCase();

  const viewerCountry = isCountryCode(savedRaw) ? savedRaw : isCountryCode(detectedRaw) ? detectedRaw : null;

  // Start on the visitor's country if it has data, otherwise the US, otherwise anything that does
  const initialCountry =
    [viewerCountry, "US"].find((code) => code && regions[code]) ?? Object.keys(regions)[0] ?? null;

  return (
    <WhereToWatchClient
      title={movieTitle}
      regions={regions}
      initialCountry={initialCountry}
      viewerCountry={viewerCountry}
      amazonUrl={amazonUrl}
      amazonCountries={AMAZON_COUNTRIES}
    />
  );
}