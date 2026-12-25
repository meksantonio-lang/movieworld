"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function NewsletterBuilder({
  initialSubject,
  initialBody,
}: {
  initialSubject: string;
  initialBody: string;
}) {
  const router = useRouter();
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [copied, setCopied] = useState<"subject" | "body" | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/chisom/login");
      } else {
        setIsLoadingAuth(false);
      }
    };
    checkUser();
  }, [router]);

  const copy = async (which: "subject" | "body", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard blocked: select the text and copy it by hand
    }
  };

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-purple-500 font-bold tracking-widest uppercase">
        Verifying Access...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white px-4 md:px-8 py-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-white/5 pb-6">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-widest">Newsletter Builder</h1>
            <p className="text-gray-400 text-sm mt-1 max-w-xl">
              This week&apos;s issue is ready below: your latest posts plus the new-this-week picks. Edit anything,
              then copy it into Buttondown.
            </p>
          </div>
          <Link href="/chisom/dashboard" className="text-xs text-purple-400 hover:text-purple-300 uppercase font-bold tracking-widest">
            ← Dashboard
          </Link>
        </div>

        <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-400 mb-8">
          <li>Edit the subject and text below until you&apos;re happy with them.</li>
          <li>Click <strong className="text-gray-200">Copy subject</strong> and <strong className="text-gray-200">Copy text</strong>.</li>
          <li>
            In{" "}
            <a href="https://buttondown.com" target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:text-pink-300 underline">
              Buttondown
            </a>
            , start a new email and paste each one in. The text is Markdown, which Buttondown understands.
          </li>
          <li>Send yourself a test first, then send it to your list.</li>
        </ol>

        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl border border-white/5 p-5">
            <label htmlFor="nl-subject" className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
              Subject
            </label>
            <input
              id="nl-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-gray-950 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors"
            />
            <button
              onClick={() => copy("subject", subject)}
              className="mt-3 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold py-2 px-6 rounded-lg transition-colors"
            >
              {copied === "subject" ? "Copied ✅" : "Copy subject"}
            </button>
          </div>

          <div className="bg-gray-900 rounded-xl border border-white/5 p-5">
            <label htmlFor="nl-body" className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
              Email text (Markdown)
            </label>
            <textarea
              id="nl-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={22}
              className="w-full bg-gray-950 text-white text-sm font-mono px-4 py-3 rounded-lg border border-gray-800 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors resize-y"
            />
            <button
              onClick={() => copy("body", body)}
              className="mt-3 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold py-2 px-6 rounded-lg transition-colors"
            >
              {copied === "body" ? "Copied ✅" : "Copy text"}
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-600 mt-6">
          Reload this page to rebuild the issue from the latest posts and releases. Reloading replaces anything
          you&apos;ve edited. Buttondown adds the unsubscribe link for you.
        </p>
      </div>
    </main>
  );
}