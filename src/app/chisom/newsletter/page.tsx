import type { Metadata } from "next";
import { supabase } from "@/lib/supabaseClient";
import { getThisWeek, buildNewsletterMarkdown } from "@/lib/thisweek";
import NewsletterBuilder from "@/components/NewsletterBuilder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Newsletter Builder | MovieWrld",
  robots: { index: false, follow: false },
};

export default async function NewsletterPage() {
  const [postsResult, sections] = await Promise.all([
    supabase
      .from("news_feed")
      .select("title, slug, summary")
      .order("published_at", { ascending: false })
      .limit(5),
    getThisWeek(6),
  ]);

  const posts = postsResult.data || [];
  const body = buildNewsletterMarkdown(posts, sections);
  const subject = posts[0]?.title ? `This week on Moviewrld: ${posts[0].title}` : "This week on Moviewrld";

  return <NewsletterBuilder initialSubject={subject} initialBody={body} />;
}