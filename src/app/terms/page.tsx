import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms of Service | MovieWrld",
  description:
    "The rules for using MovieWrld: community content, reviews and opinions, affiliate links, the AI assistant, and how to report a problem.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

const link = "text-purple-400 hover:text-pink-400 underline";

export default function TermsOfService() {
  return (
    <main className="min-h-screen bg-gray-950 pt-24 pb-20 px-4">
      <div className="max-w-4xl mx-auto bg-gray-900 border border-purple-900/30 p-8 md:p-12 rounded-2xl shadow-xl">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-6 uppercase tracking-wider">Terms of Service</h1>
        <div className="space-y-6 text-gray-300 leading-relaxed text-sm md:text-base">
          <p>Last updated: December 22, 2026</p>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">1. Acceptance of terms</h2>
            <p>
              By accessing or using MovieWrld (moviewrld.com), you agree to these terms and to our{" "}
              <a href="/privacy" className={link}>Privacy Policy</a>. If you don&apos;t agree, please don&apos;t use
              the site.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">2. What MovieWrld is, and isn&apos;t</h2>
            <p>
              MovieWrld is an entertainment information site. We publish reviews, matchups, news and details about
              movies, anime and K-dramas. <strong>We do not host, stream, upload or distribute any films, series or
              other video content.</strong> Where we show where a title is available, we link to the official services
              that carry it.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">3. Data and content credits</h2>
            <p>
              MovieWrld uses the TMDB API to supply movie, TV and anime information, images and trailers.{" "}
              <strong>This product uses the TMDB API but is not endorsed or certified by TMDB.</strong> Streaming
              availability data is provided by JustWatch. All titles, posters, backdrops, trailers and related
              materials belong to their respective owners and are shown here for information and commentary.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">4. Our reviews, matchups and opinions</h2>
            <p>
              Reviews, ratings, matchups, comparisons and articles on MovieWrld are opinion and entertainment. They
              reflect the views of their authors, not facts or professional advice, and you are free to disagree with
              them. Matchup results are based on our reading of each character&apos;s abilities and feats in their
              stories.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">5. Community content</h2>
            <p className="mb-3">
              You can post comments, reviews and replies, and you can like titles and vote in matchups, without
              creating an account. When you post:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>You are responsible for what you write, and you confirm you have the right to share it.</li>
              <li>Your comment will be public, and we may show it anywhere on the site connected to that page.</li>
              <li>
                You give us a free, non-exclusive right to display, store and moderate your comment on MovieWrld. You
                keep ownership of what you wrote.
              </li>
              <li>We may remove or edit any content, and block access to the site, at our discretion and without notice.</li>
              <li>We don&apos;t pre-approve comments, and we don&apos;t endorse the views of commenters.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">6. Acceptable use</h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>Post anything unlawful, hateful, harassing, defamatory, sexually explicit, or that shares someone else&apos;s private information.</li>
              <li>Post spam, advertising, scams or malicious links.</li>
              <li>Pretend to be MovieWrld staff or anyone else.</li>
              <li>Post links to pirated or illegally hosted movies, shows or downloads.</li>
              <li>Manipulate likes or votes with scripts, bots or repeated automated activity.</li>
              <li>Scrape the site at scale, or attempt to disrupt it, access restricted areas, or test its security.</li>
              <li>Use the site for any unlawful purpose.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">7. Artificial intelligence (Mai assistant)</h2>
            <p>
              MovieWrld features an AI assistant powered by Google Gemini. Its replies are generated automatically and
              can be wrong or out of date, including recommendations, trivia and links. Please check anything important
              yourself, and don&apos;t share personal or sensitive information in the chat.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">8. Advertising and affiliate links</h2>
            <p>
              MovieWrld may show advertising and may include affiliate links, such as links to Amazon. We may earn a
              commission when you buy through them, at no extra cost to you. As an Amazon Associate we earn from
              qualifying purchases. This never changes what we write about a title.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">9. Third-party links and services</h2>
            <p>
              The site links to services we don&apos;t run, such as streaming platforms, shops and social networks. We
              don&apos;t control them, can&apos;t guarantee that a title is available where you are, and aren&apos;t
              responsible for their content, prices or practices.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">10. Intellectual property and copyright complaints</h2>
            <p className="mb-3">
              The original text, reviews, design and branding on MovieWrld belong to us. Please don&apos;t copy them
              wholesale without permission, though quoting briefly with a link back is welcome.
            </p>
            <p className="mb-3">
              If you believe something on MovieWrld infringes your copyright, email{" "}
              <a href="mailto:moviewrld.com@gmail.com" className={link}>moviewrld.com@gmail.com</a> with:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>a description of the work you say has been copied,</li>
              <li>the web address (URL) of the page where it appears,</li>
              <li>your name and contact details, and</li>
              <li>a statement that you are the owner or authorized to act for the owner, and that the information is accurate.</li>
            </ul>
            <p className="mt-3">We&apos;ll review it promptly and remove content where appropriate.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">11. Disclaimer of warranties</h2>
            <p>
              The site and its content are provided &quot;as is&quot; and &quot;as available.&quot; We make no promise that the
              site will always be available, error-free or accurate, that information (including release dates, cast
              details and streaming availability) is complete or current, or that third-party services will work as
              described.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">12. Limitation of liability</h2>
            <p>
              To the fullest extent the law allows, MovieWrld and the people who run it are not liable for any
              indirect, incidental or consequential loss arising from your use of the site, or from content posted by
              others. Nothing in these terms limits any right you have that can&apos;t be limited by law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">13. Changes to these terms</h2>
            <p>
              We may update these terms from time to time. We&apos;ll change the date at the top when we do. If you
              keep using the site after a change, you accept the updated terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">14. Governing law</h2>
            <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">15. Contact</h2>
            <p>
              Questions about these terms? Email{" "}
              <a href="mailto:moviewrld.com@gmail.com" className={link}>moviewrld.com@gmail.com</a>.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}