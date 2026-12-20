"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabaseClient";

interface Comment {
  id: string;
  user_id: string | null;
  username: string;
  content: string;
  parent_id: string | null;
  created_at: string;
}

const NAME_KEY = "mw_commenter_name";
const COOLDOWN_MS = 20000; // 20 seconds between posts from the same browser
const MAX_COMMENT = 2000;
const MAX_NAME = 40;
const RESERVED_NAME = /(moviewrld|admin|official|staff|moderator)/i;

export default function NewsComments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [name, setName] = useState("");
  const [newComment, setNewComment] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState(""); // real visitors never see or fill this
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<{ target: string; message: string } | null>(null);

  const lastPostAt = useRef(0);

  // 1. Remember the visitor's name on this device
  useEffect(() => {
    try {
      const saved = localStorage.getItem(NAME_KEY);
      if (saved) setName(saved);
    } catch {
      // storage blocked: fine, they just type it each time
    }
  }, []);

  // 2. Fetch all comments for this specific article
  const loadComments = async () => {
    setIsLoading(true);
    setLoadError(false);

    const { data, error } = await supabase
      .from("news_comments")
      .select("*")
      .eq("news_slug", slug)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Failed to load comments:", error);
      setLoadError(true);
    } else {
      setComments(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // 3. Handle submitting a new comment OR a reply
  const handleSubmit = async (parentId: string | null = null) => {
    const target = parentId ?? "main";
    const text = (parentId ? replyText : newComment).trim();
    if (!text) return;

    // Bots fill hidden fields. Pretend it worked and drop it.
    if (honeypot) {
      setNewComment("");
      setReplyText("");
      setReplyingTo(null);
      return;
    }

    if (Date.now() - lastPostAt.current < COOLDOWN_MS) {
      setFormError({ target, message: "Please wait a few seconds before posting again." });
      return;
    }

    const displayName = name.trim() || "Anonymous";
    if (RESERVED_NAME.test(displayName)) {
      setFormError({ target, message: "Please choose a different name." });
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const { data, error } = await supabase
      .from("news_comments")
      .insert([
        {
          news_slug: slug,
          user_id: null,
          username: displayName,
          content: text,
          parent_id: parentId,
        },
      ])
      .select()
      .single();

    if (!error && data) {
      setComments((prev) => [...prev, data]);
      setNewComment("");
      setReplyText("");
      setReplyingTo(null);
      lastPostAt.current = Date.now();
      try {
        localStorage.setItem(NAME_KEY, name.trim());
      } catch {
        // ignore
      }
    } else {
      console.error("Failed to post comment:", error);
      setFormError({ target, message: "Couldn't post your comment. Please try again." });
    }

    setIsSubmitting(false);
  };

  // 4. The recursive thread builder (a plain function, NOT a component, so typing doesn't lose focus)
  const renderThread = (parentId: string | null) => {
    const childComments = comments.filter((c) => c.parent_id === parentId);

    if (childComments.length === 0) return null;

    return (
      <div className="flex flex-col gap-4 mt-4">
        {childComments.map((comment) => (
          <div key={comment.id} className={`${parentId ? "ml-4 md:ml-8 border-l-2 border-purple-900/50 pl-4" : ""}`}>
            {/* Comment Bubble */}
            <div className="bg-purple-950/30 border border-white/5 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs uppercase shadow-lg">
                  {comment.username.slice(0, 2)}
                </div>
                <div>
                  <h4 className="text-white text-sm font-bold">{comment.username}</h4>
                  <p className="text-gray-500 text-[10px]">
                    {new Date(comment.created_at).toLocaleDateString()} at {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{comment.content}</p>
              
              {/* Reply Button */}
              <button 
                onClick={() => {
                  setReplyingTo(replyingTo === comment.id ? null : comment.id);
                  setFormError(null);
                }}
                className="text-pink-400 hover:text-pink-300 text-xs font-bold mt-3 transition-colors uppercase tracking-wider"
              >
                {replyingTo === comment.id ? "Cancel Reply" : "Reply"}
              </button>
            </div>

            {/* Hidden Reply Input Box */}
            {replyingTo === comment.id && (
              <div className="mt-3 ml-4">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={MAX_NAME}
                  placeholder="Your name (optional)"
                  className="w-full md:w-1/2 mb-2 bg-gray-900/50 border border-purple-500/30 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-pink-500 transition-colors"
                />
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  maxLength={MAX_COMMENT}
                  placeholder={`Replying to ${comment.username}...`}
                  className="w-full bg-gray-900/50 border border-purple-500/30 text-white text-sm rounded-xl p-3 focus:outline-none focus:border-pink-500 transition-colors min-h-[80px]"
                />
                {formError?.target === comment.id && (
                  <p className="text-red-400 text-xs mt-1">{formError.message}</p>
                )}
                <button
                  onClick={() => handleSubmit(comment.id)}
                  disabled={isSubmitting || !replyText.trim()}
                  className="mt-2 bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold py-2 px-6 rounded-full disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? "Posting..." : "Post Reply"}
                </button>
              </div>
            )}

            {/* Recursively render any replies to THIS comment! */}
            {renderThread(comment.id)}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="mt-16 pt-12 border-t border-purple-900/50">
      <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-8">
        Join the Conversation
      </h3>

      {/* Main Comment Input (no login needed) */}
      <div className="mb-10 bg-gray-900/40 p-4 rounded-2xl border border-white/5">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={MAX_NAME}
          placeholder="Your name (optional)"
          className="w-full md:w-1/3 mb-3 bg-gray-950/60 border border-white/10 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500 transition-colors placeholder-gray-600"
        />

        {/* Honeypot: hidden from people, bots tend to fill it in */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          name="website"
        />

        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          maxLength={MAX_COMMENT}
          placeholder="What are your thoughts on this?"
          className="w-full bg-transparent text-white text-sm p-2 focus:outline-none min-h-[100px] resize-y placeholder-gray-600"
        />
        {formError?.target === "main" && (
          <p className="text-red-400 text-xs mt-1">{formError.message}</p>
        )}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
          <span className="text-[10px] text-gray-600">
            {newComment.length}/{MAX_COMMENT}
          </span>
          <button
            onClick={() => handleSubmit(null)}
            disabled={isSubmitting || !newComment.trim()}
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-8 rounded-full disabled:opacity-50 transition-colors uppercase tracking-wider text-sm shadow-lg shadow-purple-900/20"
          >
            {isSubmitting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </div>

      {/* Render the Threads */}
      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} aria-hidden="true" className="bg-purple-950/30 border border-white/5 rounded-xl p-4 animate-pulse">
              <div className="h-4 w-28 bg-gray-800 rounded mb-3" />
              <div className="h-3 w-full bg-gray-800 rounded mb-2" />
              <div className="h-3 w-2/3 bg-gray-800 rounded" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="text-center py-8">
          <p className="text-gray-300 mb-3">Couldn&apos;t load comments right now.</p>
          <button
            onClick={loadComments}
            className="bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold py-2 px-6 rounded-full transition-colors"
          >
            Retry
          </button>
        </div>
      ) : comments.length > 0 ? (
        renderThread(null)
      ) : (
        <p className="text-gray-500 text-center italic py-8">No comments yet. Be the first to start the discussion!</p>
      )}
    </div>
  );
}