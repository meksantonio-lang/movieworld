"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";
import RichTextEditor from "@/components/RichTextEditor";
import { guessSides, isVersus, type PostType } from "@/lib/matchups";

interface Comment {
  id: number;
  media_id: number;
  media_type?: string;
  user_name: string;
  comment_text: string;
  created_at: string;
}

interface NewsComment {
  id: string;
  news_slug: string;
  username: string;
  content: string;
  created_at: string;
}

interface NewsItem {
  id: string;
  title: string;
  source_type: string;
  category: string;
  published_at: string;
  is_exclusive: boolean;
  post_type: string;
}

interface RelatedItem {
  type: "movie" | "tv";
  id: number;
}

// Turns saved values like "movie:1429" back into { type, id } for the editor
function parseRelated(raw: unknown): RelatedItem[] {
  if (!Array.isArray(raw)) return [];
  const items: RelatedItem[] = [];
  for (const entry of raw) {
    const [type, idText] = String(entry).split(":");
    const id = parseInt(idText, 10);
    if ((type === "movie" || type === "tv") && !isNaN(id)) {
      items.push({ type, id });
    }
  }
  return items;
}

// Red box for errors, green box for everything else
const messageClass = (msg: string) =>
  msg.startsWith("Error") || msg.startsWith("Image Upload Error")
    ? "bg-red-900/30 border border-red-500/50 text-red-200 p-3 rounded-lg text-sm mb-6"
    : "bg-green-900/30 border border-green-500/50 text-green-200 p-3 rounded-lg text-sm mb-6";

export default function AdminDashboard() {
  const router = useRouter();
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  
  // Review State
  const [mediaId, setMediaId] = useState("");
  const [mediaType, setMediaType] = useState<"movie" | "tv">("movie");
  const [reviewText, setReviewText] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

  // Moderation State
  const [commentTab, setCommentTab] = useState<'reviews' | 'news'>('reviews');
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(true);
  const [newsComments, setNewsComments] = useState<NewsComment[]>([]);
  const [isLoadingNewsComments, setIsLoadingNewsComments] = useState(true);

  // News Room State
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [activeNewsTab, setActiveNewsTab] = useState<'manage' | 'write'>('manage');
  
  // Custom News Publishing State
  const [editingId, setEditingId] = useState<string | null>(null); // set while editing an existing post
  const [isLoadingEdit, setIsLoadingEdit] = useState(false);
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [newsCategory, setNewsCategory] = useState("Hollywood");
  const [postType, setPostType] = useState<PostType>("news");
  const [sideA, setSideA] = useState("");
  const [sideB, setSideB] = useState("");
  const [relatedItems, setRelatedItems] = useState<RelatedItem[]>([]);
  const [relatedType, setRelatedType] = useState<"movie" | "tv">("movie");
  const [relatedIdInput, setRelatedIdInput] = useState("");
  const [isExclusive, setIsExclusive] = useState(false);
  const [isPublishingNews, setIsPublishingNews] = useState(false);
  const [newsMessage, setNewsMessage] = useState("");
  
  // Cover Image State
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingCoverUrl, setExistingCoverUrl] = useState<string | null>(null); // cover already saved on the post being edited

  // 1. Authenticate the User
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/chisom/login");
      } else {
        setIsLoadingAuth(false);
        fetchRecentComments();
        fetchRecentNewsComments();
        fetchNewsItems();
      }
    };
    checkUser();
  }, [router]);

  // 2. Fetch Latest Comments for Moderation
  const fetchRecentComments = async () => {
    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    if (!error && data) {
      setComments(data);
    }
    setIsLoadingComments(false);
  };

  // 2b. Fetch Latest News Article Comments for Moderation
  const fetchRecentNewsComments = async () => {
    const { data, error } = await supabase
      .from("news_comments")
      .select("id, news_slug, username, content, created_at")
      .order("created_at", { ascending: false })
      .limit(20);

    if (!error && data) {
      setNewsComments(data);
    }
    setIsLoadingNewsComments(false);
  };

  // 3. Fetch News Items for Management
  const fetchNewsItems = async () => {
    setIsLoadingNews(true);
    const { data, error } = await supabase
      .from("news_feed")
      .select("id, title, source_type, category, published_at, is_exclusive, post_type")
      .order("published_at", { ascending: false })
      .limit(100);

    if (!error && data) {
      setNewsList(data);
    }
    setIsLoadingNews(false);
  };

  // 4. Publish an Official Review
  const handlePublishReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    setReviewMessage("");

    // A review is identified by BOTH the type and the TMDB id,
    // because a movie and a TV show can share the same number
    const { error } = await supabase.from("admin_reviews").upsert({
      media_id: Number(mediaId),
      media_type: mediaType,
      review_text: reviewText,
    }, { onConflict: 'media_type,media_id' });

    if (error) {
      setReviewMessage(`Error: ${error.message}`);
    } else {
      setReviewMessage("✅ Review published successfully!");
      setMediaId("");
      setReviewText("");
      setTimeout(() => setReviewMessage(""), 3000);
    }
    setIsPublishing(false);
  };

  // 4b. Load an existing review so it can be edited
  const handleLoadReview = async () => {
    if (!mediaId) {
      setReviewMessage("Enter the TMDB ID first, then load its review.");
      return;
    }
    setIsLoadingReview(true);
    setReviewMessage("");

    const { data, error } = await supabase
      .from("admin_reviews")
      .select("review_text")
      .eq("media_type", mediaType)
      .eq("media_id", Number(mediaId))
      .maybeSingle();

    if (error) {
      setReviewMessage(`Error: ${error.message}`);
    } else if (data) {
      setReviewText(data.review_text);
      setReviewMessage("✏️ Loaded the existing review. Edit it, then publish to update.");
    } else {
      setReviewMessage("No review exists for that title yet. Write one below.");
    }
    setIsLoadingReview(false);
  };

  // 5. Delete a Comment (Moderation)
  const handleDeleteComment = async (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this comment?");
    if (!confirmDelete) return;

    // A delete the database refuses can return no error but also no rows, so check both
    const { data, error } = await supabase.from("comments").delete().eq("id", id).select("id");
    if (!error && data && data.length > 0) {
      setComments(comments.filter((c) => c.id !== id));
    } else {
      alert("Failed to delete comment.");
    }
  };

  // 5b. Delete a News Article Comment (its replies are deleted with it)
  const handleDeleteNewsComment = async (id: string) => {
    const confirmDelete = window.confirm("Delete this comment? Any replies to it will be deleted too.");
    if (!confirmDelete) return;

    const { data, error } = await supabase.from("news_comments").delete().eq("id", id).select("id");
    if (!error && data && data.length > 0) {
      fetchRecentNewsComments(); // refresh, since replies were removed as well
    } else {
      alert("Failed to delete comment.");
    }
  };

  // 6. Delete a News Article
  const handleDeleteNews = async (id: string) => {
    const confirmDelete = window.confirm("Delete this news article permanently from The Feed?");
    if (!confirmDelete) return;

    const { error } = await supabase.from("news_feed").delete().eq("id", id);
    if (!error) {
      setNewsList(newsList.filter((n) => n.id !== id));
      if (editingId === id) resetNewsForm();
    } else {
      alert("Failed to delete news article.");
    }
  };

  // 6b. Turn the "Exclusive" label on/off for an existing post
  const handleToggleExclusive = async (id: string, current: boolean) => {
    const { data, error } = await supabase
      .from("news_feed")
      .update({ is_exclusive: !current })
      .eq("id", id)
      .select("id");

    // An update the database refuses can return no error but also no rows, so check both
    if (!error && data && data.length > 0) {
      setNewsList(newsList.map((n) => (n.id === id ? { ...n, is_exclusive: !current } : n)));
    } else {
      alert("Failed to update the Exclusive label.");
    }
  };

  // Clears the scoop form and leaves edit mode
  const resetNewsForm = () => {
    setEditingId(null);
    setNewsTitle("");
    setNewsSummary("");
    setNewsContent("");
    setNewsCategory("Hollywood");
    setPostType("news");
    setSideA("");
    setSideB("");
    setRelatedItems([]);
    setRelatedIdInput("");
    setIsExclusive(false);
    setCoverImageFile(null);
    setImagePreview("");
    setExistingCoverUrl(null);
  };

  // Fills Side A / Side B from a title like "Madara vs Gojo"
  const fillSidesFromTitle = (title: string) => {
    const guess = guessSides(title);
    if (guess) {
      setSideA(guess.a);
      setSideB(guess.b);
      return true;
    }
    return false;
  };

  const handlePostTypeChange = (value: PostType) => {
    setPostType(value);
    // Nice shortcut: fill the sides from the title if they're still empty
    if (isVersus(value) && !sideA.trim() && !sideB.trim()) {
      fillSidesFromTitle(newsTitle);
    }
  };

  // 6c. Open an existing post in the form for editing
  const handleStartEdit = async (id: string) => {
    setIsLoadingEdit(true);
    setNewsMessage("");

    const { data, error } = await supabase
      .from("news_feed")
      .select("id, title, summary, content, category, cover_image, image_url, is_exclusive, related_media, post_type, side_a, side_b")
      .eq("id", id)
      .single();

    if (error || !data) {
      alert("Couldn't load that post for editing.");
      setIsLoadingEdit(false);
      return;
    }

    const loadedType: PostType =
      data.post_type === "matchup" || data.post_type === "comparison" ? data.post_type : "news";

    setNewsTitle(data.title || "");
    setNewsSummary(data.summary || "");
    setNewsContent(data.content || "");
    setNewsCategory(data.category || "Hollywood");
    setIsExclusive(!!data.is_exclusive);
    setRelatedItems(parseRelated(data.related_media));
    setRelatedIdInput("");
    setCoverImageFile(null);
    setImagePreview("");
    setExistingCoverUrl(data.cover_image || data.image_url || null);
    setPostType(loadedType);

    // Use the saved sides, or read them from the title for posts made before this feature
    const guess = isVersus(loadedType) ? guessSides(data.title || "") : null;
    setSideA(data.side_a || guess?.a || "");
    setSideB(data.side_b || guess?.b || "");

    setEditingId(data.id);
    setActiveNewsTab('write');
    setIsLoadingEdit(false);
  };

  // Related titles builder: add / remove
  const handleAddRelated = () => {
    const id = parseInt(relatedIdInput.trim(), 10);
    if (isNaN(id) || id <= 0) return;

    const alreadyAdded = relatedItems.some((item) => item.type === relatedType && item.id === id);
    if (!alreadyAdded) {
      setRelatedItems([...relatedItems, { type: relatedType, id }]);
    }
    setRelatedIdInput("");
  };

  const handleRemoveRelated = (type: "movie" | "tv", id: number) => {
    setRelatedItems(relatedItems.filter((item) => !(item.type === type && item.id === id)));
  };

  // Handle File Selection for Cover Image
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCoverImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // 7. Publish a new scoop, or save changes to the one being edited
  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsMessage("");

    // Matchups & comparisons need both sides for the vote buttons
    if (isVersus(postType) && (!sideA.trim() || !sideB.trim())) {
      setNewsMessage("Error: Matchups and comparisons need both Side A and Side B filled in.");
      return;
    }

    setIsPublishingNews(true);

    // Keep the current cover unless a new file is chosen (or the cover was removed)
    let finalImageUrl: string | null = existingCoverUrl;

    if (coverImageFile) {
      const fileExt = coverImageFile.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}-${Date.now()}.${fileExt}`;
      const filePath = `covers/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('news-images')
        .upload(filePath, coverImageFile);

      if (uploadError) {
        setNewsMessage(`Image Upload Error: ${uploadError.message}`);
        setIsPublishingNews(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('news-images')
        .getPublicUrl(filePath);

      finalImageUrl = publicUrlData.publicUrl;
    }

    // Related titles are saved with their type (e.g. "movie:1429", "tv:85937")
    // The old plain-ID list is still saved too, for pages that haven't been updated yet
    const relatedMedia = relatedItems.map((item) => `${item.type}:${item.id}`);
    const relatedMediaIdsLegacy = relatedItems.map((item) => item.id);

    const versus = isVersus(postType);

    if (editingId) {
      // EDIT MODE: update the existing post (its URL and publish date stay the same)
      const { data, error } = await supabase
        .from("news_feed")
        .update({
          title: newsTitle,
          summary: newsSummary,
          content: newsContent,
          category: newsCategory,
          image_url: finalImageUrl,
          cover_image: finalImageUrl,
          is_exclusive: isExclusive,
          post_type: postType,
          side_a: versus ? sideA.trim() : null,
          side_b: versus ? sideB.trim() : null,
          related_media: relatedMedia,
          related_media_ids: relatedMediaIdsLegacy,
        })
        .eq("id", editingId)
        .select("id");

      // An update the database refuses can return no error but also no rows, so check both
      if (error || !data || data.length === 0) {
        setNewsMessage(`Error: ${error?.message || "The update was not saved."}`);
      } else {
        setNewsMessage("✅ Scoop updated!");
        resetNewsForm();
        fetchNewsItems();
        setTimeout(() => {
          setNewsMessage("");
          setActiveNewsTab('manage');
        }, 2000);
      }
    } else {
      // NEW POST MODE
      const slug = newsTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).substring(2, 7);

      const { error } = await supabase.from("news_feed").insert({
        title: newsTitle,
        slug: slug,
        summary: newsSummary,
        content: newsContent,
        category: newsCategory,
        image_url: finalImageUrl, 
        cover_image: finalImageUrl, 
        source_type: 'Manual',
        is_exclusive: isExclusive,
        post_type: postType,
        side_a: versus ? sideA.trim() : null,
        side_b: versus ? sideB.trim() : null,
        published_at: new Date().toISOString(),
        related_media: relatedMedia,
        related_media_ids: relatedMediaIdsLegacy
      });

      if (error) {
        setNewsMessage(`Error: ${error.message}`);
      } else {
        setNewsMessage("✅ Scoop Published!");
        resetNewsForm();
        fetchNewsItems(); 
        setTimeout(() => {
          setNewsMessage("");
          setActiveNewsTab('manage'); 
        }, 2000);
      }
    }
    setIsPublishingNews(false);
  };

  // 8. Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/chisom/login");
  };

  if (isLoadingAuth) {
    return <div className="min-h-screen bg-gray-950 flex items-center justify-center text-purple-500 font-bold tracking-widest uppercase">Verifying Access...</div>;
  }

  const shownCover = imagePreview || existingCoverUrl || "";

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col md:flex-row">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 bg-gray-900 border-r border-white/5 flex flex-col p-6 shrink-0">
        <div className="mb-10">
          <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-1">Studio</h2>
          <p className="text-purple-400 text-xs font-bold uppercase tracking-widest">Admin Dashboard</p>
        </div>
        
        <nav className="flex flex-col gap-4 flex-grow">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors text-sm font-bold uppercase tracking-wider flex items-center gap-2">
            ← Back to Site
          </Link>
        </nav>

        <button 
          onClick={handleLogout}
          className="mt-auto bg-red-900/20 text-red-400 hover:bg-red-900/40 hover:text-red-300 font-bold py-3 px-4 rounded-lg transition-colors border border-red-900/50"
        >
          Sign Out
        </button>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-grow p-6 md:p-10 lg:p-16 overflow-y-auto h-screen custom-scrollbar">
        <h1 className="text-3xl font-black uppercase tracking-widest mb-10 border-b border-white/5 pb-4">
          Command Center
        </h1>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 mb-10">
          
          {/* LEFT COLUMN: THE REVIEW PUBLISHER */}
          <section className="bg-gray-900 rounded-2xl p-6 md:p-8 border border-white/5 shadow-2xl h-fit">
            <h3 className="text-xl font-bold uppercase tracking-widest mb-6 text-purple-400">Publish Official Review</h3>
            
            {reviewMessage && (
              <div className={messageClass(reviewMessage)}>
                {reviewMessage}
              </div>
            )}

            <form onSubmit={handlePublishReview} className="space-y-5">
              <div>
                <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
                  Type
                </label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as "movie" | "tv")}
                  className="w-full bg-gray-950 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors"
                >
                  <option value="movie">Movie</option>
                  <option value="tv">TV Show (Anime / K-Drama)</option>
                </select>
                <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">Movie = page URL starts with /movies/. Anime and K-Drama pages are TV Show.</p>
              </div>

              <div>
                <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
                  TMDB Media ID
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="number"
                    required
                    value={mediaId}
                    onChange={(e) => setMediaId(e.target.value)}
                    className="flex-grow bg-gray-950 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors"
                    placeholder="e.g., 12345"
                  />
                  <button
                    type="button"
                    onClick={handleLoadReview}
                    disabled={isLoadingReview}
                    className="bg-gray-800 hover:bg-gray-700 text-white font-bold text-sm px-5 py-3 rounded-lg transition-colors border border-gray-700 disabled:opacity-50"
                  >
                    {isLoadingReview ? "Loading..." : "Load existing review"}
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">Find this in the URL of the movie page. Already reviewed it? Load it, edit, and publish again to update.</p>
              </div>

              <div>
                <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
                  Editorial Review
                </label>
                <textarea
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={6}
                  className="w-full bg-gray-950 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors resize-none"
                  placeholder="e.g. This latest episode completely blew my mind..."
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isPublishing}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition-colors mt-2 disabled:opacity-50"
              >
                {isPublishing ? "Publishing..." : "Publish to MovieWrld"}
              </button>
            </form>
          </section>

          {/* RIGHT COLUMN: COMMUNITY MODERATION */}
          <section className="bg-gray-900 rounded-2xl p-6 md:p-8 border border-white/5 shadow-2xl flex flex-col h-[500px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold uppercase tracking-widest text-pink-400">Recent Comments</h3>
              <button
                onClick={commentTab === 'reviews' ? fetchRecentComments : fetchRecentNewsComments}
                className="text-xs text-gray-400 hover:text-white uppercase font-bold tracking-widest"
              >
                Refresh
              </button>
            </div>

            {/* Comment Tabs */}
            <div className="flex bg-gray-950 rounded-lg p-1 border border-gray-800 mb-4 self-start">
              <button
                onClick={() => setCommentTab('reviews')}
                className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-widest transition-colors ${commentTab === 'reviews' ? 'bg-pink-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Reviews
              </button>
              <button
                onClick={() => setCommentTab('news')}
                className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-widest transition-colors ${commentTab === 'news' ? 'bg-pink-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                News
              </button>
            </div>

            <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-4">
              {commentTab === 'reviews' ? (
                isLoadingComments ? (
                  <div className="text-gray-500 animate-pulse text-sm">Loading comments...</div>
                ) : comments.length === 0 ? (
                  <div className="text-gray-500 italic text-sm">No comments yet.</div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="bg-gray-950 p-4 rounded-xl border border-white/5 group relative">
                      <div className="flex items-start justify-between mb-2 gap-4">
                        <div>
                          <span className="font-bold text-gray-200 text-sm">{comment.user_name}</span>
                          <span className="text-gray-600 text-xs ml-2">
                            ID: {comment.media_id}{comment.media_type ? ` (${comment.media_type})` : ""}
                          </span>
                        </div>
                        <button 
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-red-500 hover:text-red-400 text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 bg-gray-950 pl-2"
                        >
                          Delete
                        </button>
                      </div>
                      <p className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
                        {comment.comment_text}
                      </p>
                    </div>
                  ))
                )
              ) : isLoadingNewsComments ? (
                <div className="text-gray-500 animate-pulse text-sm">Loading comments...</div>
              ) : newsComments.length === 0 ? (
                <div className="text-gray-500 italic text-sm">No news comments yet.</div>
              ) : (
                newsComments.map((comment) => (
                  <div key={comment.id} className="bg-gray-950 p-4 rounded-xl border border-white/5 group relative">
                    <div className="flex items-start justify-between mb-2 gap-4">
                      <div className="min-w-0">
                        <span className="font-bold text-gray-200 text-sm">{comment.username}</span>
                        <Link
                          href={`/feed/${comment.news_slug}`}
                          target="_blank"
                          className="text-purple-400 hover:text-purple-300 text-xs ml-2 break-all"
                        >
                          view article ↗
                        </Link>
                      </div>
                      <button 
                        onClick={() => handleDeleteNewsComment(comment.id)}
                        className="text-red-500 hover:text-red-400 text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 bg-gray-950 pl-2"
                      >
                        Delete
                      </button>
                    </div>
                    <p className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
                      {comment.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

        </div>

        {/* BOTTOM SECTION: NEWS ROOM */}
        <section className="bg-gray-900 rounded-2xl p-6 md:p-8 border border-white/5 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h3 className="text-2xl font-black uppercase tracking-widest text-white">The News Room</h3>
              <p className="text-gray-400 text-sm mt-1">Manage your published posts or write a new scoop.</p>
            </div>
            
            {/* News Tabs */}
            <div className="flex bg-gray-950 rounded-lg p-1 border border-gray-800">
              <button 
                onClick={() => setActiveNewsTab('manage')}
                className={`px-4 py-2 rounded-md text-sm font-bold uppercase tracking-widest transition-colors ${activeNewsTab === 'manage' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Manage Feed
              </button>
              <button 
                onClick={() => setActiveNewsTab('write')}
                className={`px-4 py-2 rounded-md text-sm font-bold uppercase tracking-widest transition-colors ${activeNewsTab === 'write' ? 'bg-pink-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                {editingId ? "Editing Scoop" : "Write Scoop"}
              </button>
            </div>
          </div>

          {/* TAB 1: MANAGE EXISTING NEWS */}
          {activeNewsTab === 'manage' && (
            <div className="flex flex-col h-[400px]">
              <div className="flex justify-end mb-4">
                <button onClick={fetchNewsItems} className="text-xs text-gray-400 hover:text-white uppercase font-bold tracking-widest">
                  Refresh List
                </button>
              </div>
              <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-3">
                {isLoadingNews ? (
                  <div className="text-gray-500 animate-pulse">Loading news feed...</div>
                ) : newsList.length === 0 ? (
                  <div className="text-gray-500 italic">No news articles yet. Write your first scoop!</div>
                ) : (
                  newsList.map((item) => (
                    <div key={item.id} className="bg-gray-950 p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
                      <div className="flex-grow">
                        <div className="flex flex-wrap items-center gap-3 mb-1">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${item.category === 'Hollywood' ? 'bg-purple-900/50 text-purple-300' : 'bg-pink-900/50 text-pink-300'}`}>
                            {item.category}
                          </span>
                          {isVersus(item.post_type) && (
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${item.post_type === 'matchup' ? 'bg-orange-900/40 text-orange-300 border-orange-700/40' : 'bg-sky-900/40 text-sky-300 border-sky-700/40'}`}>
                              {item.post_type === 'matchup' ? 'Matchup' : 'Comparison'}
                            </span>
                          )}
                          <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{item.source_type}</span>
                          {item.is_exclusive && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-yellow-900/40 text-yellow-300 border border-yellow-700/40">
                              Exclusive
                            </span>
                          )}
                        </div>
                        <h4 className="text-gray-200 font-bold leading-tight line-clamp-1">{item.title}</h4>
                      </div>
                      <div className="shrink-0 flex items-center gap-4">
                        <button
                          onClick={() => handleStartEdit(item.id)}
                          disabled={isLoadingEdit}
                          className="text-purple-400 hover:text-purple-300 text-xs font-bold uppercase tracking-widest sm:opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleExclusive(item.id, item.is_exclusive)}
                          className="text-yellow-400 hover:text-yellow-300 text-xs font-bold uppercase tracking-widest sm:opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          {item.is_exclusive ? "Remove Exclusive" : "Mark Exclusive"}
                        </button>
                        <button 
                          onClick={() => handleDeleteNews(item.id)}
                          className="text-red-500 hover:text-red-400 text-xs font-bold uppercase tracking-widest sm:opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: WRITE / EDIT A SCOOP */}
          {activeNewsTab === 'write' && (
            <div className="bg-gray-950 p-6 rounded-xl border border-gray-800">
              {editingId && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-purple-900/20 border border-purple-500/40 text-purple-200 p-3 rounded-lg text-sm mb-6">
                  <span>✏️ You are editing an existing post. Its link and publish date will stay the same.</span>
                  <button
                    type="button"
                    onClick={resetNewsForm}
                    className="shrink-0 text-xs font-bold uppercase tracking-widest text-purple-300 hover:text-white"
                  >
                    Cancel Editing
                  </button>
                </div>
              )}

              {newsMessage && (
                <div className={messageClass(newsMessage)}>
                  {newsMessage}
                </div>
              )}
              
              <form onSubmit={handlePublishNews} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Scoop Title</label>
                    <input 
                      type="text" 
                      required 
                      value={newsTitle} 
                      onChange={(e) => setNewsTitle(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} 
                      className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-pink-500 focus:outline-none transition-colors" 
                      placeholder="e.g. Breaking: New Matrix Movie Announced" 
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Category</label>
                    <select value={newsCategory} onChange={(e) => setNewsCategory(e.target.value)} className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-pink-500 focus:outline-none transition-colors">
                      <option value="Hollywood">Hollywood</option>
                      <option value="Anime">Anime</option>
                      <option value="KDrama">K-Drama</option>
                      <option value="Gaming">Gaming</option>
                    </select>
                  </div>
                </div>

                {/* ⚔️ POST TYPE (news / matchup / comparison) */}
                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Post Type</label>
                  <select
                    value={postType}
                    onChange={(e) => handlePostTypeChange(e.target.value as PostType)}
                    className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-pink-500 focus:outline-none transition-colors"
                  >
                    <option value="news">News / Editorial</option>
                    <option value="matchup">Matchup (Who wins?)</option>
                    <option value="comparison">Comparison (Which one to watch?)</option>
                  </select>

                  {isVersus(postType) && (
                    <div className="mt-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={sideA}
                          onChange={(e) => setSideA(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
                          maxLength={60}
                          className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-orange-500 focus:outline-none transition-colors"
                          placeholder="Side A, e.g. Madara"
                        />
                        <input
                          type="text"
                          value={sideB}
                          onChange={(e) => setSideB(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
                          maxLength={60}
                          className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-sky-500 focus:outline-none transition-colors"
                          placeholder="Side B, e.g. Gojo"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-4 mt-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!fillSidesFromTitle(newsTitle)) {
                              setNewsMessage('Error: Couldn\'t find "X vs Y" in the title. Type the sides in by hand.');
                            }
                          }}
                          className="text-xs font-bold uppercase tracking-widest text-pink-400 hover:text-pink-300"
                        >
                          Fill from title
                        </button>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                          These become the vote buttons. The post also appears on the Matchups page.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 🔥 RELATED TITLES BUILDER (type + TMDB ID) */}
                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Related Titles (Optional)</label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select
                      value={relatedType}
                      onChange={(e) => setRelatedType(e.target.value as "movie" | "tv")}
                      className="sm:w-56 bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-pink-500 focus:outline-none transition-colors"
                    >
                      <option value="movie">Movie</option>
                      <option value="tv">TV Show (Anime / K-Drama)</option>
                    </select>
                    <input
                      type="number"
                      value={relatedIdInput}
                      onChange={(e) => setRelatedIdInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddRelated();
                        }
                      }}
                      className="flex-grow bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-pink-500 focus:outline-none transition-colors"
                      placeholder="TMDB ID, e.g. 1429"
                    />
                    <button
                      type="button"
                      onClick={handleAddRelated}
                      className="bg-gray-800 hover:bg-gray-700 text-white font-bold px-6 py-3 rounded-lg transition-colors border border-gray-700"
                    >
                      Add
                    </button>
                  </div>

                  {relatedItems.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {relatedItems.map((item) => (
                        <span
                          key={`${item.type}:${item.id}`}
                          className="flex items-center gap-2 bg-pink-900/30 border border-pink-700/40 text-pink-200 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full"
                        >
                          {item.type === "movie" ? "Movie" : "TV"} · {item.id}
                          <button
                            type="button"
                            onClick={() => handleRemoveRelated(item.type, item.id)}
                            aria-label={`Remove ${item.type} ${item.id}`}
                            className="text-pink-300 hover:text-white leading-none"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-wider">Links this scoop to those title pages. Movie = page URL starts with /movies/. Anime and K-Drama pages are TV Show.</p>
                </div>

                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Cover Image (Upload)</label>
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-800 border-dashed rounded-lg cursor-pointer bg-gray-900 hover:bg-gray-800 transition-colors relative overflow-hidden group">
                      {shownCover ? (
                        <img src={shownCover} alt="Cover Preview" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                      ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <svg className="w-8 h-8 mb-4 text-gray-500 group-hover:text-pink-500 transition-colors" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
                          </svg>
                          <p className="mb-2 text-sm text-gray-400"><span className="font-bold text-pink-500">Click to upload</span> or drag and drop</p>
                          <p className="text-xs text-gray-500 uppercase tracking-widest">PNG, JPG, WEBP</p>
                        </div>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageSelect} />
                    </label>
                  </div>
                  {shownCover && (
                    <div className="mt-2 flex items-center gap-4">
                      <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                        {imagePreview ? "New image selected" : "Current cover"} · click the box to replace
                      </span>
                      <button 
                        type="button" 
                        onClick={() => { setCoverImageFile(null); setImagePreview(""); setExistingCoverUrl(null); }} 
                        className="text-xs text-red-500 font-bold uppercase tracking-widest hover:text-red-400"
                      >
                        Remove Image
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Short Summary (Shows on Homepage)</label>
                  <input 
                    type="text" 
                    required 
                    value={newsSummary} 
                    onChange={(e) => setNewsSummary(e.target.value)} 
                    onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
                    className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-pink-500 focus:outline-none transition-colors" 
                    placeholder="A quick one-sentence hook..." 
                  />
                </div>

                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Full Story (Rich Text)</label>
                  {/* The key makes the editor reload its text whenever a different post is opened */}
                  <RichTextEditor key={editingId ?? "new"} value={newsContent} onChange={setNewsContent} />
                </div>

                {/* ⭐ EXCLUSIVE CHECKBOX */}
                <div>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isExclusive}
                      onChange={(e) => setIsExclusive(e.target.checked)}
                      className="w-5 h-5 accent-pink-600 cursor-pointer"
                    />
                    <span className="text-sm text-gray-300 font-bold uppercase tracking-widest">
                      Mark as Exclusive Scoop
                    </span>
                  </label>
                  <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">Shows an "Exclusive" label on this post in The Feed and on the homepage</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 mt-2">
                  <button type="submit" disabled={isPublishingNews} className="w-full md:w-auto bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-8 rounded-lg transition-colors disabled:opacity-50">
                    {isPublishingNews
                      ? (editingId ? "Saving..." : "Publishing & Uploading...")
                      : (editingId ? "Save Changes" : "Publish to The Feed")}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetNewsForm}
                      className="text-sm text-gray-400 hover:text-white font-bold uppercase tracking-widest"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

        </section>

      </main>
    </div>
  );
}