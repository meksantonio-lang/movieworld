import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About MovieWrld | Reviews, Matchups & Entertainment News",
  description:
    "MovieWrld is an independent entertainment site covering movies, anime and K-dramas with original reviews, anime matchups, news and streaming info.",
  alternates: { canonical: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gray-950 px-4 md:px-8 py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-widest mb-8">
          About MovieWrld
        </h1>

        <div className="space-y-8 text-gray-300 leading-relaxed">
          <p className="text-lg">
            MovieWrld is an independent entertainment site for people who love movies, anime and
            K-dramas. We write original reviews, settle the biggest anime debates in our matchups,
            publish the latest scoops, and help you work out what to watch next and where to stream it.
          </p>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-3">What you&apos;ll find here</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-white">Original reviews.</strong> Our own take on movies, anime
                and K-dramas, written by us, with a clear verdict. Look for the &ldquo;Moviewrld Review&rdquo; box
                on a title&apos;s page.
              </li>
              <li>
                <strong className="text-white">
                  <Link href="/matchups" className="hover:text-pink-400">Matchups &amp; comparisons</Link>.
                </strong>{" "}
                Character showdowns and head-to-head series comparisons, with a vote so you can have your say.
              </li>
              <li>
                <strong className="text-white">
                  <Link href="/feed" className="hover:text-pink-400">News &amp; scoops</Link>.
                </strong>{" "}
                Entertainment news and editorials we write ourselves.
              </li>
              <li>
                <strong className="text-white">Ratings, trailers and cast.</strong> Details for every
                title, plus community ratings and reviews from readers like you.
              </li>
              <li>
                <strong className="text-white">Where to watch.</strong> Streaming availability by country,
                so you can find a legal place to watch.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-3">How we work</h2>
            <p>
              Our reviews and matchups are opinion pieces, and we say so. Matchup results come down to
              our reading of each character&apos;s abilities and feats, and the community votes show
              where readers disagree. We don&apos;t accept payment for reviews.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-3">What we don&apos;t do</h2>
            <p>
              MovieWrld does not host, stream or distribute any movies or shows. When we point you
              somewhere to watch something, we link to the official services that carry it.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-3">Data &amp; credits</h2>
            <p>
              Movie and series information comes from{" "}
              <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:text-pink-300 underline">TMDB</a>
              . This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming
              availability data is provided by{" "}
              <a href="https://www.justwatch.com" target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:text-pink-300 underline">JustWatch</a>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-3">How we&apos;re funded</h2>
            <p>
              MovieWrld is free to use. We may earn a small commission when you buy through Amazon links
              (we&apos;re an Amazon Associate and earn from qualifying purchases), and we may show
              advertising. This never changes what we write about a title.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-3">Get in touch</h2>
            <p>
              Questions, corrections, or want to work with us? Email{" "}
              <a href="mailto:moviewrld.com@gmail.com" className="text-pink-400 hover:text-pink-300 underline">
                moviewrld.com@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}