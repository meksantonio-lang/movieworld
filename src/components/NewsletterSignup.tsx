"use client";

import { useState } from "react";

// Set this in your hosting settings once you have a Buttondown account (see the setup steps)
const USERNAME = process.env.NEXT_PUBLIC_BUTTONDOWN_USERNAME;

export default function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // No Buttondown account connected yet: show nothing rather than a form that doesn't work
  if (!USERNAME) return null;

  const action = `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(USERNAME)}`;

  return (
    <section
      className={`rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-900/30 via-gray-900 to-gray-900 shadow-xl ${
        compact ? "p-5" : "p-6 md:p-8"
      }`}
    >
      <div className={`flex flex-col gap-4 ${compact ? "md:flex-row md:items-center md:justify-between" : ""}`}>
        <div className="md:max-w-md">
          <h3 className={`font-black text-white uppercase tracking-wider ${compact ? "text-lg" : "text-2xl"}`}>
            Get the weekly Moviewrld newsletter
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            New releases, our latest reviews and matchups, and the best of the week. No spam, and you can
            unsubscribe any time.
          </p>
        </div>

        <div className="md:min-w-[22rem]">
          {submitted ? (
            <div className="text-sm text-green-200 bg-green-900/20 border border-green-500/40 rounded-lg p-4">
              <p className="font-bold mb-1">Almost there! ✅</p>
              <p>
                Check your inbox (and your spam folder) for an email asking you to confirm your subscription.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                }}
                className="mt-3 text-xs font-bold uppercase tracking-widest text-pink-400 hover:text-pink-300"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <form
              action={action}
              method="post"
              target="_blank"
              onSubmit={() => setSubmitted(true)}
              className="flex flex-col sm:flex-row gap-3"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Your email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                name="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-grow bg-gray-950 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors placeholder-gray-600"
              />
              <input type="hidden" value="1" name="embed" />
              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-colors whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          )}
          {!submitted && (
            <p className="text-[11px] text-gray-500 mt-2">
              By subscribing you agree to our{" "}
              <a href="/privacy" className="underline hover:text-gray-300">Privacy Policy</a>.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}