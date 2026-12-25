import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy Policy | MovieWrld",
  description:
    "How MovieWrld handles your data: comments, likes and votes, the newsletter, analytics, advertising cookies, affiliate links and our AI assistant.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

const link = "text-purple-400 hover:text-pink-400 underline";

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-gray-950 pt-24 pb-20 px-4">
      <div className="max-w-4xl mx-auto bg-gray-900 border border-purple-900/30 p-8 md:p-12 rounded-2xl shadow-xl">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-6 uppercase tracking-wider">Privacy Policy</h1>
        <div className="space-y-6 text-gray-300 leading-relaxed text-sm md:text-base">
          <p>Last updated: December 25, 2026</p>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">1. Who we are</h2>
            <p>
              MovieWrld (moviewrld.com) is an independent entertainment website covering movies, anime and
              K-dramas. This policy explains what information we collect when you use the site, why, and the
              choices you have. You can reach us at{" "}
              <a href="mailto:moviewrld.com@gmail.com" className={link}>moviewrld.com@gmail.com</a> or through our{" "}
              <a href="/contact" className={link}>contact page</a>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">2. The short version</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>You don&apos;t need an account to use MovieWrld. We only collect your email address if you contact us through the contact form or by email, or if you subscribe to our newsletter.</li>
              <li>Comments and reviews you post are public. Please don&apos;t put personal details in them.</li>
              <li>We use an anonymous random ID stored in your browser so your likes and votes can be saved. It isn&apos;t linked to your name.</li>
              <li>We use analytics to understand how the site is used, and advertising and affiliate partners that may set cookies.</li>
              <li>We don&apos;t sell your personal information.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">3. Information we collect</h2>
            <ul className="list-disc pl-5 space-y-3">
              <li>
                <strong>Comments, reviews and replies.</strong> If you post one, we store the text, the name you
                choose to show (optional, and it can be anything, including &quot;Anonymous&quot;), and the time you posted
                it. This is displayed publicly on the page where you posted it.
              </li>
              <li>
                <strong>Likes, dislikes and matchup votes.</strong> When you like a title or article, or vote in a
                matchup, your browser creates a random identifier that we store alongside your reaction so we can count
                one per device and let you change or remove it. It isn&apos;t connected to your name or email. Clearing
                your browser data resets it.
              </li>
              <li>
                <strong>Your watchlist.</strong> Saved titles stay in your own browser. They aren&apos;t sent to us.
              </li>
              <li>
                <strong>Preferences stored on your device.</strong> We remember the name you last used to comment, and
                the streaming region you pick, so you don&apos;t have to enter them again.
              </li>
              <li>
                <strong>Usage and technical data.</strong> Like most websites, our hosting and analytics providers
                receive your IP address, browser and device type, pages visited, and similar technical information.
                We use your IP address to work out your approximate country so we can show streaming options that are
                available where you are. We don&apos;t keep your exact location.
              </li>
              <li>
                <strong>AI assistant (Mai).</strong> Messages you type into the chat assistant are sent to Google&apos;s
                Gemini service to generate a reply. We don&apos;t save these conversations. Please don&apos;t share
                personal or sensitive information in the chat.
              </li>
              <li>
                <strong>Messages to us.</strong> If you use our contact form, we store your name, email address, the
                subject and your message, plus the random device ID described above (used only to limit spam), so that
                we can read and reply to you. If you email us directly, we keep your message and address for the same
                reason.
              </li>
              <li>
                <strong>Newsletter.</strong> If you subscribe, we collect your email address so we can send you our
                newsletter. We confirm your subscription by email first, and every newsletter has an unsubscribe link.
                You can also ask us to remove you at any time.
              </li>
            </ul>
            <p className="mt-3">
              We don&apos;t currently offer visitor accounts. If that changes, we&apos;ll update this policy first.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">4. How we use information</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>To run the site, display comments, and count likes and votes.</li>
              <li>To show streaming availability for your region.</li>
              <li>To understand which content is useful and improve the site.</li>
              <li>To keep the site secure, and to stop spam and abuse.</li>
              <li>To show advertising and earn affiliate commissions, which help pay for the site.</li>
              <li>To respond to your messages and requests, and to send the newsletter to people who subscribed.</li>
            </ul>
            <p className="mt-3">
              Where privacy law requires a legal basis, we rely on our legitimate interests in running, securing and
              improving the site, and on your consent where we ask for it (for example, for advertising and analytics
              cookies, and for the newsletter).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">5. Cookies and similar technologies</h2>
            <p className="mb-3">We and our partners use cookies and browser storage for the following:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Essential and preference storage:</strong> your anonymous device ID, your watchlist, your commenter name and your region choice.</li>
              <li><strong>Analytics:</strong> Google Analytics (which uses cookies) and Vercel Web Analytics (which doesn&apos;t use cookies).</li>
              <li><strong>Advertising:</strong> Google AdSense and its partners (see section 6).</li>
              <li><strong>Embedded content:</strong> trailers are played through YouTube, which may set its own cookies when the video loads or plays.</li>
              <li><strong>Affiliate links:</strong> Amazon may set cookies after you click through (see section 7).</li>
            </ul>
            <p className="mt-3">
              You can block or delete cookies in your browser settings. Some features, such as saving your likes and
              watchlist, may not work if you do.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">6. Advertising (Google AdSense)</h2>
            <p className="mb-3">
              We use, or may use, Google AdSense and other third-party advertising companies to show ads on MovieWrld.
              These companies may use cookies and similar technologies to show ads based on your visits to this and
              other websites.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Google, as a third-party vendor, uses cookies to serve ads on our site.</li>
              <li>Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to our site and/or other sites on the Internet.</li>
              <li>
                You can opt out of personalized advertising by visiting{" "}
                <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer" className={link}>Google Ads Settings</a>.
                You can also opt out of some third-party vendors&apos; use of cookies for personalized advertising at{" "}
                <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className={link}>www.aboutads.info</a>.
              </li>
              <li>
                To learn how Google uses data from sites that use its services, see{" "}
                <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className={link}>
                  How Google uses information from sites or apps that use our services
                </a>.
              </li>
              <li>
                If you are in the European Economic Area, the United Kingdom or Switzerland, you will be asked for your
                consent before personalized ads are shown, and you can change your choice at any time.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">7. Affiliate links</h2>
            <p>
              Some links on MovieWrld, such as links to Amazon, are affiliate links. If you buy something after
              clicking one, we may earn a commission at no extra cost to you. As an Amazon Associate we earn from
              qualifying purchases. The company you are sent to handles your information under its own privacy
              notice.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">8. Service providers and data sources</h2>
            <p className="mb-3">
              We use trusted providers to run the site. They process data on our behalf and under their own privacy
              terms:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Vercel</strong> hosts the website and provides web analytics.</li>
              <li><strong>Supabase</strong> stores comments, likes, votes, messages sent through the contact form, and our content.</li>
              <li><strong>Buttondown</strong> sends our newsletter and stores the email addresses of people who subscribe to it.</li>
              <li><strong>Google</strong> provides Analytics, AdSense, YouTube video playback and the Gemini AI service.</li>
              <li><strong>TMDB</strong> supplies movie and series information, and <strong>JustWatch</strong> supplies streaming availability. We send them requests for titles, not information about you.</li>
            </ul>
            <p className="mt-3">
              We don&apos;t sell your personal information. We may disclose information if the law requires it, or to
              protect the site and its users.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">9. How long we keep information</h2>
            <p>
              Comments, reviews, likes and votes are kept until they are removed, either by us or at your request.
              Analytics and server logs are kept by the providers for the periods set in their own policies. Messages
              sent through the contact form or by email are kept for as long as needed to deal with your request, and
              we&apos;ll delete them on request. Newsletter subscribers stay on our list until they unsubscribe or ask
              us to remove them.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">10. Your choices and rights</h2>
            <p className="mb-3">
              Depending on where you live (including Nigeria, the EEA, the UK and some US states), you may have the
              right to ask what personal information we hold about you, to have it corrected or deleted, and to object
              to certain uses. In practice:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Remove a comment or review:</strong> email us the link to the page and the text of the comment,
                and we&apos;ll remove it.
              </li>
              <li>
                <strong>Reset your likes, votes and watchlist:</strong> clear this site&apos;s data in your browser.
              </li>
              <li>
                <strong>Unsubscribe from the newsletter:</strong> use the unsubscribe link at the bottom of any
                newsletter, or email us and we&apos;ll remove you.
              </li>
              <li>
                <strong>Analytics:</strong> you can use the{" "}
                <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className={link}>Google Analytics opt-out add-on</a>.
              </li>
              <li>
                <strong>Advertising:</strong> use the opt-out links in section 6.
              </li>
              <li>
                <strong>Anything else:</strong> email{" "}
                <a href="mailto:moviewrld.com@gmail.com" className={link}>moviewrld.com@gmail.com</a>. We&apos;ll reply as
                soon as we reasonably can. You also have the right to complain to your local data protection authority.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">11. International transfers</h2>
            <p>
              Our service providers operate in several countries, including the United States, so your information may
              be processed outside the country where you live.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">12. Children</h2>
            <p>
              MovieWrld is not directed at children under 13, and we don&apos;t knowingly collect personal information
              from them. If you believe a child has posted personal information on the site, email us and we&apos;ll
              remove it.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">13. Security</h2>
            <p>
              We take reasonable steps to protect the information we hold, but no website or storage system is
              completely secure, so we can&apos;t guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">14. External links</h2>
            <p>
              Our website contains links to other websites, including streaming services and shops. We don&apos;t
              control them and aren&apos;t responsible for their privacy practices. We encourage you to read the privacy
              notice of every site you visit.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">15. Changes to this policy</h2>
            <p>
              We may update this policy from time to time. When we do, we&apos;ll change the date at the top of this
              page. Please check back occasionally.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3 mt-8">16. Contact us</h2>
            <p>
              Questions about this policy or your information? Use our{" "}
              <a href="/contact" className={link}>contact page</a> or email{" "}
              <a href="mailto:moviewrld.com@gmail.com" className={link}>moviewrld.com@gmail.com</a>.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}