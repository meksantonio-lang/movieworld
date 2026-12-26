import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { notFound } from 'next/navigation';
import NewsComments from '@/components/NewsComments';
import NewsLikeButton from '@/components/NewsLikeButton';
import MatchupVote from '@/components/MatchupVote';
import { getSides, isVersus } from '@/lib/matchups';
import { SITE_URL, truncate, absoluteUrl, jsonLd } from '@/lib/seo';

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type PageProps = {
  params: Promise<{ slug: string }>;
};

// The page title is written the way people actually search ("Sasuke vs Yuta: who would win?"),
// while the headline on the page keeps your own title.
function searchTitle(article: { title: string; post_type?: string | null; side_a?: string | null; side_b?: string | null }) {
  const sides = isVersus(article.post_type) ? getSides(article) : null;
  if (sides) {
    return article.post_type === "matchup"
      ? `${sides.a} vs ${sides.b}: Who Would Win? Full Matchup Breakdown`
      : `${sides.a} vs ${sides.b}: Which One Should You Watch?`;
  }
  return article.title;
}

// Gives any image inside the post body an alt text if it doesn't already have one
function addMissingAlt(html: string, alt: string) {
  const safeAlt = alt.replace(/"/g, "&quot;");
  return html.replace(/<img\b(?![^>]*\balt\s*=)/gi, `<img alt="${safeAlt}"`);
}

// ==========================================
// METADATA GENERATOR FOR SEARCH ENGINES & SOCIAL CARDS
// ==========================================
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  // Await the params object (Required in Next.js 15)
  const { slug } = await params;

  const { data: article } = await supabase
    .from('news_feed')
    .select('title, summary, image_url, cover_image, published_at, post_type, side_a, side_b')
    .eq('slug', slug)
    .single();

  // Fallback in case the article gets deleted or the URL is invalid
  if (!article) {
    return {
      title: "Article Not Found | MovieWrld",
      robots: { index: false },
    };
  }

  const displayImage = article.cover_image || article.image_url || `${SITE_URL}/Logo.png`;
  const fallbackSummary = truncate(article.summary || "Read the latest entertainment news on MovieWrld.", 160);
  const canonicalUrl = `${SITE_URL}/feed/${slug}`;

  return {
    title: `${searchTitle(article)} | MovieWrld`,
    description: fallbackSummary,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: article.title,
      description: fallbackSummary,
      url: canonicalUrl,
      siteName: "MovieWrld",
      images: [
        {
          url: displayImage, 
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
      locale: "en_US",
      type: "article",
      publishedTime: article.published_at || undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: fallbackSummary,
      images: [displayImage],
    },
  };
}

// ==========================================
// MAIN PAGE COMPONENT
// ==========================================
export default async function ArticlePage({ params }: PageProps) {
  // ✅ Await the dynamic parameters to satisfy Next.js 15 async requirements
  const resolvedParams = await params;

  // Fetch the specific article matching the URL slug
  const { data: article, error } = await supabase
    .from('news_feed')
    .select('*')
    .eq('slug', resolvedParams.slug)
    .single();

  if (error || !article) {
    notFound(); // Triggers the Next.js 404 page if the article doesn't exist
  }

  // More posts of the same kind, so readers (and Google) can keep moving through the site
  const postType: string = article.post_type || "news";
  const { data: moreRaw } = await supabase
    .from('news_feed')
    .select('id, slug, title, cover_image, image_url')
    .eq('post_type', postType)
    .neq('slug', resolvedParams.slug)
    .order('published_at', { ascending: false })
    .limit(4);
  const morePosts = moreRaw || [];
  const moreHeading =
    postType === "matchup" ? "More matchups" : postType === "comparison" ? "More comparisons" : "More from The Feed";

  // Determine the best cover image to show
  const displayImage = article.cover_image || article.image_url;

  // Clean the text: Replace non-breaking spaces with normal spaces so words wrap naturally,
  // and make sure every image in the post has alt text
  const rawContent = article.content || article.summary || "";
  const cleanContent = addMissingAlt(rawContent.replace(/&nbsp;/g, ' '), article.title);

  // Matchups & comparisons get a "Who wins?" vote
  const sides = isVersus(article.post_type) ? getSides(article) : null;

  // 🤖 Structured data so Google understands this page
  const canonicalUrl = `${SITE_URL}/feed/${resolvedParams.slug}`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": article.post_type === "news" ? "NewsArticle" : "Article",
    "headline": truncate(article.title, 110),
    "description": article.summary || undefined,
    "image": displayImage ? [absoluteUrl(displayImage)] : undefined,
    "articleSection": article.category || undefined,
    "datePublished": article.published_at,
    "dateModified": article.published_at,
    "mainEntityOfPage": { "@type": "WebPage", "@id": canonicalUrl },
    "author": { "@type": "Organization", "name": "Moviewrld", "url": SITE_URL },
    "publisher": {
      "@type": "Organization",
      "name": "Moviewrld",
      "logo": { "@type": "ImageObject", "url": `${SITE_URL}/Logo2.png` },
    },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "The Feed", "item": `${SITE_URL}/feed` },
      { "@type": "ListItem", "position": 3, "name": article.title, "item": canonicalUrl },
    ],
  };

  return (
    <main className="min-h-screen bg-black py-10 px-4 md:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs) }}
      />

      <article className="max-w-4xl mx-auto bg-purple-950/20 border border-purple-900/50 rounded-2xl overflow-hidden shadow-2xl">
        
        {/* Back Button */}
        <div className="p-6 pb-0">
          <Link href="/feed" className="inline-flex items-center text-purple-400 hover:text-pink-400 transition-colors font-medium text-sm mb-6">
            &larr; Back to The Feed
          </Link>
        </div>

        {/* Header Section */}
        <div className="px-6 md:px-12 pt-4 pb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              {article.category}
            </span>
            <span className="text-gray-400 text-sm font-medium">
              {new Date(article.published_at).toLocaleDateString('en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}
            </span>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-6">
            {article.title}
          </h1>
        </div>

        {/* Feature Image */}
        {displayImage && (
          <div className="w-full h-[400px] md:h-[500px] relative bg-gray-900">
            <img 
              src={displayImage} 
              alt={article.title}
              className="object-cover w-full h-full"
            />
          </div>
        )}

        {/* Article Content */}
        <div className="px-6 md:px-12 py-10">
          
         {/* THE UPGRADED RICH TEXT RENDERER */}
          <div 
            className="prose prose-invert prose-lg max-w-none text-gray-300 whitespace-pre-wrap
              [&_img]:w-full [&_img]:rounded-xl [&_img]:my-8 [&_img]:shadow-2xl [&_img]:border [&_img]:border-white/10"
            dangerouslySetInnerHTML={{ __html: cleanContent }}
          />

          {/* WHO WINS? VOTE (matchups & comparisons only) */}
          {sides && (
            <MatchupVote
              slug={resolvedParams.slug}
              title={article.title}
              sideA={sides.a}
              sideB={sides.b}
              postType={article.post_type as "matchup" | "comparison"}
            />
          )}

          {/* --- THE ACTION BAR --- */}
          <div className="mt-12 pt-8 border-t border-purple-900/50 flex flex-col sm:flex-row items-center justify-between gap-6">
            <NewsLikeButton slug={resolvedParams.slug} />
            
            {/* A quick jump-to-comments button for smooth UX */}
            <a href="#comments" className="text-sm font-bold text-purple-400 hover:text-pink-400 uppercase tracking-widest transition-colors flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
              Discuss This
            </a>
          </div>

          {/* MORE POSTS OF THE SAME KIND */}
          {morePosts.length > 0 && (
            <section className="mt-12 pt-8 border-t border-purple-900/50">
              <div className="flex items-end justify-between mb-5">
                <h2 className="text-xl font-black text-white uppercase tracking-wider">{moreHeading}</h2>
                <Link
                  href={postType === "news" ? "/feed" : "/matchups"}
                  className="text-xs font-bold text-purple-400 hover:text-pink-400 uppercase tracking-widest transition-colors"
                >
                  See all &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {morePosts.map((post) => {
                  const image = post.cover_image || post.image_url;
                  return (
                    <Link
                      key={post.id}
                      href={`/feed/${post.slug}`}
                      className="group flex flex-col bg-gray-900/60 rounded-xl overflow-hidden border border-white/5 hover:border-purple-500 transition-colors"
                    >
                      <div className="h-24 w-full bg-gray-900 overflow-hidden">
                        {image ? (
                          <img
                            src={image}
                            alt={post.title}
                            loading="lazy"
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="flex items-center justify-center w-full h-full text-purple-700 font-black text-xs uppercase tracking-widest">
                            MovieWrld
                          </div>
                        )}
                      </div>
                      <p className="p-3 text-sm font-bold text-gray-200 leading-snug line-clamp-3 group-hover:text-pink-400 transition-colors">
                        {post.title}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* THE NEW COMMENTS ENGINE! */}
          <div id="comments">
            <NewsComments slug={resolvedParams.slug} />
          </div>

        </div>
      </article>
    </main>
  );
}