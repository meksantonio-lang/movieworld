import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact MovieWrld | Get in Touch",
  description:
    "Questions, corrections, copyright requests or partnership ideas? Send MovieWrld a message or email us directly.",
  alternates: { canonical: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gray-950 px-4 md:px-8 py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-widest mb-6">
          Contact Us
        </h1>
        <p className="text-gray-300 leading-relaxed text-lg mb-10">
          Have a question, spotted a mistake, or want to work with us? Send us a message and we&apos;ll
          get back to you as soon as we can.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="md:col-span-2 bg-gray-900 border border-purple-900/30 rounded-2xl p-6 md:p-8 shadow-xl">
            <ContactForm />
          </div>

          <aside className="space-y-6">
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-sm font-black text-white uppercase tracking-widest mb-3">Email us</h2>
              <a
                href="mailto:moviewrld.com@gmail.com"
                className="text-pink-400 hover:text-pink-300 underline break-all text-sm"
              >
                moviewrld.com@gmail.com
              </a>
            </div>

            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-sm font-black text-white uppercase tracking-widest mb-3">Good reasons to write</h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-gray-400">
                <li>Corrections to a review, matchup or article</li>
                <li>Copyright or content removal requests</li>
                <li>Requests to remove a comment you posted</li>
                <li>Partnerships and collaborations</li>
                <li>General feedback and ideas</li>
              </ul>
            </div>

            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-sm font-black text-white uppercase tracking-widest mb-3">Find us online</h2>
              <div className="flex flex-col gap-2 text-sm">
                <a href="https://facebook.com/moviewrld101" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">Facebook</a>
                <a href="https://youtube.com/@maskedi1t" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">YouTube</a>
                <a href="https://tiktok.com/@moviewrld.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">TikTok</a>
              </div>
            </div>
          </aside>
        </div>

        <p className="text-xs text-gray-500 leading-relaxed">
          We use the details you send only to reply to you. See our{" "}
          <a href="/privacy" className="text-gray-400 hover:text-white underline">Privacy Policy</a> for more.
        </p>
      </div>
    </main>
  );
}