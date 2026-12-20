"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

export type ProviderInfo = {
  id: number;
  name: string;
  logo: string | null;
};

export type RegionData = {
  link: string | null; // TMDB/JustWatch page for this title in this country
  flatrate: ProviderInfo[];
  free: ProviderInfo[];
  ads: ProviderInfo[];
  rent: ProviderInfo[];
  buy: ProviderInfo[];
};

type Props = {
  title: string;
  regions: Record<string, RegionData>;
  initialCountry: string | null;
  viewerCountry: string | null;
  amazonUrl: string;
  amazonCountries: string[];
};

// A clean, scalable dictionary mapping streaming platforms to their search URLs
const directLinkMap: Record<string, (query: string) => string> = {
  'netflix': (q) => `https://www.netflix.com/search?q=${q}`,
  'tubi': (q) => `https://tubitv.com/search/${q}`,
  'crunchyroll': (q) => `https://www.crunchyroll.com/search?q=${q}`,
  'pluto': (q) => `https://pluto.tv/search?q=${q}`,
  'plex': (q) => `https://watch.plex.tv/search?query=${q}`,
  'kanopy': (q) => `https://www.kanopy.com/en/search?q=${q}`,
  'roku': (q) => `https://therokuchannel.roku.com/search/${q}`,
  'peacock': (q) => `https://www.peacocktv.com/watch/search?q=${q}`,
  'retrocrush': (q) => `https://www.retrocrush.tv/search?q=${q}`,
  'vudu': (q) => `https://www.vudu.com/content/movies/search?searchString=${q}`,
  'anime-planet': (q) => `https://www.anime-planet.com/anime/all?name=${q}`,
};

// Returns a direct search link for services we know, or null so the country's JustWatch page is used instead
function getDirectLink(providerName: string, title: string): string | null {
  const encodedTitle = encodeURIComponent(title);
  const name = providerName.toLowerCase();

  for (const [platform, urlBuilder] of Object.entries(directLinkMap)) {
    if (name.includes(platform)) {
      return urlBuilder(encodedTitle);
    }
  }
  return null;
}

const dedupe = (list: ProviderInfo[]) => {
  const seen = new Set<number>();
  return list.filter((p) => !seen.has(p.id) && seen.add(p.id));
};

const SECTIONS = [
  { key: "flatrate", label: "Stream with a subscription", dot: "text-sky-400", border: "hover:border-sky-500", cta: "WATCH NOW", ctaColor: "text-sky-400" },
  { key: "free", label: "Free to watch", dot: "text-green-400", border: "hover:border-green-500", cta: "STREAM FREE", ctaColor: "text-green-400" },
  { key: "rent", label: "Rent", dot: "text-amber-400", border: "hover:border-amber-500", cta: "RENT", ctaColor: "text-amber-400" },
  { key: "buy", label: "Buy", dot: "text-purple-400", border: "hover:border-purple-500", cta: "BUY", ctaColor: "text-purple-400" },
] as const;

export default function WhereToWatchClient({
  title,
  regions,
  initialCountry,
  viewerCountry,
  amazonUrl,
  amazonCountries,
}: Props) {
  const [country, setCountry] = useState<string | null>(initialCountry);

  // Country names in English ("NG" -> "Nigeria")
  const nameOf = useMemo(() => {
    try {
      const names = new Intl.DisplayNames(["en"], { type: "region" });
      return (code: string) => names.of(code) || code;
    } catch {
      return (code: string) => code;
    }
  }, []);

  const countryOptions = useMemo(
    () => Object.keys(regions).sort((a, b) => nameOf(a).localeCompare(nameOf(b))),
    [regions, nameOf]
  );

  const handleCountryChange = (code: string) => {
    setCountry(code);
    // Remember the choice on this device (used by the server on the next page)
    try {
      document.cookie = `mw_country=${code}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Cookies blocked: the choice just won't be remembered
    }
  };

  const region = country ? regions[country] : null;
  const hasAnyData = countryOptions.length > 0;

  // Tell the visitor when their own country isn't listed and we're showing another one
  const showFallbackNote = !!viewerCountry && !regions[viewerCountry] && !!country;

  const showAmazon = amazonCountries.includes(country ?? viewerCountry ?? "US");

  const listFor = (key: (typeof SECTIONS)[number]["key"]): ProviderInfo[] => {
    if (!region) return [];
    if (key === "free") return dedupe([...region.free, ...region.ads]);
    return region[key];
  };

  return (
    <section className="bg-gray-900 p-6 md:p-8 rounded-3xl border border-white/5 shadow-2xl max-w-4xl mb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-2xl font-black text-white">Where to Watch</h3>
          <p className="text-xs text-gray-500 mt-1">Stream, rent, or buy</p>
        </div>

        {hasAnyData && (
          <div className="flex items-center gap-2">
            <label htmlFor="wtw-country" className="text-xs text-gray-500 uppercase tracking-widest font-bold">
              Region
            </label>
            <select
              id="wtw-country"
              value={country ?? ""}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="bg-gray-800 text-white text-sm font-medium px-3 py-2 rounded-lg border border-gray-700 focus:border-purple-500 focus:outline-none max-w-[200px]"
            >
              {countryOptions.map((code) => (
                <option key={code} value={code}>
                  {nameOf(code)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {showFallbackNote && country && viewerCountry && (
        <p className="mb-6 text-sm text-gray-400 bg-white/5 border border-white/10 rounded-lg px-4 py-3">
          We don&apos;t have streaming info for {nameOf(viewerCountry)} yet, so this is what&apos;s available in{" "}
          {nameOf(country)}. Some services may not work in your region.
        </p>
      )}

      <div className="flex flex-col gap-8">
        {!hasAnyData && (
          <p className="text-sm text-gray-400">
            We don&apos;t have streaming information for this title yet.
          </p>
        )}

        {SECTIONS.map((section) => {
          const providers = listFor(section.key);
          if (providers.length === 0) return null;

          return (
            <div key={section.key} className="flex flex-col gap-3">
              <h4 className={`text-xs font-black uppercase tracking-widest flex items-center gap-2 ${section.dot}`}>
                <span className="w-2 h-2 rounded-full bg-current shadow-[0_0_8px_currentColor]"></span>
                {section.label}
              </h4>

              <div className="flex flex-wrap gap-4">
                {providers.map((provider) => {
                  const href = getDirectLink(provider.name, title) ?? region?.link ?? null;
                  const content = (
                    <>
                      {provider.logo ? (
                        <Image
                          src={`https://image.tmdb.org/t/p/w92${provider.logo}`}
                          alt={provider.name}
                          width={40}
                          height={40}
                          className="rounded-md"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-md bg-gray-700" />
                      )}
                      <div className="flex flex-col pr-2">
                        <span className="text-white font-medium">{provider.name}</span>
                        <span className={`text-xs font-bold tracking-wider ${section.ctaColor}`}>
                          {section.cta}
                        </span>
                      </div>
                    </>
                  );

                  const cardClass = `flex items-center gap-3 bg-gray-800 transition rounded-lg p-3 border border-gray-700 w-full sm:w-auto ${section.border}`;

                  return href ? (
                    <a
                      key={`${section.key}-${provider.id}`}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${cardClass} hover:bg-gray-700`}
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={`${section.key}-${provider.id}`} className={cardClass}>
                      {content}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Amazon (US store only, since that's where your affiliate tag earns) */}
        {showAmazon && (
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-[#00A8E1]">
              <span className="w-2 h-2 rounded-full bg-current"></span>
              Also on Amazon
            </h4>

            <a
              href={amazonUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="group relative flex items-center justify-between w-full sm:w-max gap-4 bg-[#00A8E1]/10 hover:bg-[#00A8E1] border border-[#00A8E1]/30 hover:border-[#00A8E1] rounded-xl px-6 py-4 transition-all duration-300"
            >
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 text-[#00A8E1] group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.707 3.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 11.414V19a2 2 0 002 2h4a1 1 0 001-1v-4h2v4a1 1 0 001 1h4a2 2 0 002-2v-7.586l-.707.707a1 1 0 001.414-1.414l-7-7z" />
                </svg>
                <span className="text-lg font-bold text-white tracking-wide">Get on Amazon</span>
              </div>
              <svg className="w-5 h-5 text-[#00A8E1] group-hover:text-white group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </a>
            <p className="text-[11px] text-gray-500">
              As an Amazon Associate, Moviewrld earns from qualifying purchases.
            </p>
          </div>
        )}
      </div>

      {/* Required credit for TMDB's streaming data */}
      <p className="mt-8 pt-4 border-t border-white/10 text-[11px] text-gray-500">
        Streaming availability data provided by{" "}
        <a
          href="https://www.justwatch.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-400 hover:text-white underline"
        >
          JustWatch
        </a>
        . Availability can change, so check the service before you plan your watch.
      </p>
    </section>
  );
}