"use client";

import { useState, useRef } from "react";

export default function HeroSection({ heroMovie, heroTrailerKey }: { heroMovie: any, heroTrailerKey: string | null }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const movieTitle = heroMovie?.title || heroMovie?.name || "Trending title";

  // Lighter image than "original": plenty sharp for this card, much smaller download
  const backdropUrl = heroMovie?.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${heroMovie.backdrop_path}`
    : null;

  // Mute/unmute through the YouTube player itself, so the trailer doesn't restart
  const toggleMute = () => {
    const command = isMuted ? "unMute" : "mute";
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: command, args: "" }),
      "https://www.youtube.com"
    );
    setIsMuted(!isMuted);
  };

  return (
    <section className="relative w-full max-w-7xl mx-auto mb-16 rounded-2xl overflow-hidden shadow-2xl bg-gray-900 flex flex-col md:aspect-video group">
      {/* Note: relative positioning ensures the mobile mute button stays anchored perfectly */}
      
      {/* Video Frame Holder */}
      <div className="relative w-full aspect-video md:absolute md:inset-0 md:h-full">
        {heroTrailerKey && isPlaying ? (
          <iframe
            ref={iframeRef}
            className="w-full h-full object-cover pointer-events-none"
            src={`https://www.youtube.com/embed/${heroTrailerKey}?autoplay=1&mute=0&playsinline=1&loop=1&playlist=${heroTrailerKey}&controls=0&showinfo=0&rel=0&enablejsapi=1`}
            title={`${movieTitle} trailer`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          ></iframe>
        ) : (
          <>
            {backdropUrl ? (
              <img
                src={backdropUrl}
                alt={movieTitle}
                fetchPriority="high"
                className="w-full h-full object-cover opacity-60"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                Trailer Unavailable
              </div>
            )}

            {/* Play button: the YouTube player only loads after the visitor taps this */}
            {heroTrailerKey && (
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label={`Play ${movieTitle} trailer`}
                className="absolute inset-0 z-20 flex items-center justify-center cursor-pointer"
              >
                <span className="flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-purple-600/90 hover:bg-purple-500 text-white shadow-2xl border border-white/20 backdrop-blur-md transition-all group-hover:scale-110">
                  <svg className="w-9 h-9 md:w-11 md:h-11 ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </button>
            )}
          </>
        )}
      </div>

      {/* Unmute/Mute Toggle Button (only while the trailer is playing) */}
      {heroTrailerKey && isPlaying && (
        <button
          onClick={toggleMute}
          className="absolute top-4 right-4 z-20 bg-black/40 hover:bg-black/80 text-white p-3 rounded-full backdrop-blur-md transition-all border border-white/10 shadow-xl pointer-events-auto"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          )}
        </button>
      )}
      
      {/* Responsive Details Content Block */}
      <div className="w-full p-6 bg-gray-900/90 border-t border-white/5 md:border-none md:p-8 md:bg-gradient-to-t md:from-gray-950 md:via-gray-950/70 md:to-transparent md:absolute md:bottom-0 md:left-0 md:z-10 pointer-events-none">
        <span className="bg-purple-600 text-white text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-2 inline-block shadow-lg">
          #1 Trending
        </span>
        <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-white mb-2 line-clamp-1 drop-shadow-md">
          {heroMovie?.title || heroMovie?.name}
        </h2>
        <p className="text-xs sm:text-sm text-gray-300 max-w-2xl line-clamp-2 md:line-clamp-3 drop-shadow-md">
          {heroMovie?.overview}
        </p>
      </div>
    </section>
  );
}