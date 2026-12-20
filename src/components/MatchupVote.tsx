"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { votePercents } from "@/lib/matchups";

type Choice = "a" | "b";

interface MatchupVoteProps {
  slug: string;
  title: string;
  sideA: string;
  sideB: string;
  postType: "matchup" | "comparison";
}

// Gets (or creates) a unique device ID. Falls back to a temporary one if storage is blocked.
function getSessionId(): string {
  try {
    let id = localStorage.getItem("mw_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("mw_session_id", id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export default function MatchupVote({ slug, title, sideA, sideB, postType }: MatchupVoteProps) {
  const [votes, setVotes] = useState({ a: 0, b: 0 });
  const [myChoice, setMyChoice] = useState<Choice | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const loadVotes = async (session: string) => {
    const { data, error } = await supabase.rpc("get_matchup_votes", {
      p_slug: slug,
      p_session_id: session,
    });

    if (!error && data && data.length > 0) {
      setVotes({ a: Number(data[0].votes_a) || 0, b: Number(data[0].votes_b) || 0 });
      setMyChoice(data[0].my_choice === "a" || data[0].my_choice === "b" ? data[0].my_choice : null);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const id = getSessionId();
    setSessionId(id);
    loadVotes(id);
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleVote = async (choice: Choice) => {
    if (!sessionId || isLoading || isSaving) return;

    // Clicking your current choice again removes your vote
    const next: Choice | null = myChoice === choice ? null : choice;

    // Instant front-end update
    setVotes((prev) => {
      const updated = { ...prev };
      if (myChoice) updated[myChoice] = Math.max(0, updated[myChoice] - 1);
      if (next) updated[next] += 1;
      return updated;
    });
    setMyChoice(next);

    setIsSaving(true);
    const { error } = await supabase.rpc("cast_matchup_vote", {
      p_slug: slug,
      p_session_id: sessionId,
      p_choice: next ?? "none",
    });

    if (error) {
      console.error("Failed to save vote:", error);
      // Put the buttons back to what the database really says
      await loadVotes(sessionId);
    }
    setIsSaving(false);
  };

  // ---- Sharing ----
  const shareText = `${title} - ${postType === "matchup" ? "Who wins?" : "Which one would you watch?"} Vote on Moviewrld:`;

  const shareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${window.location.href}`)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: nothing more we can do here
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, text: shareText, url: window.location.href });
    } catch {
      // The visitor closed the share sheet
    }
  };

  const { a: pctA, b: pctB, total } = votePercents(votes.a, votes.b);
  const hasVoted = myChoice !== null;

  const sideButton = (choice: Choice, label: string, pct: number) => {
    const selected = myChoice === choice;
    const accent = choice === "a" ? "orange" : "sky";

    return (
      <button
        type="button"
        onClick={() => handleVote(choice)}
        disabled={isLoading}
        aria-pressed={selected}
        className={`relative overflow-hidden rounded-xl border px-4 py-5 text-left transition-all disabled:opacity-60 ${
          selected
            ? accent === "orange"
              ? "border-orange-500 bg-orange-500/10"
              : "border-sky-500 bg-sky-500/10"
            : "border-white/10 bg-gray-900/60 hover:border-white/30"
        }`}
      >
        {/* Result bar fills in once you've voted */}
        {hasVoted && (
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 ${accent === "orange" ? "bg-orange-600/25" : "bg-sky-600/25"} transition-all duration-700`}
            style={{ width: `${pct}%` }}
          />
        )}
        <span className="relative flex items-center justify-between gap-3">
          <span className="text-white font-black text-lg leading-tight break-words">{label}</span>
          {hasVoted && <span className="text-white font-black text-xl shrink-0">{pct}%</span>}
        </span>
        {selected && (
          <span className="relative block mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-300">
            Your pick
          </span>
        )}
      </button>
    );
  };

  return (
    <section className="mt-12 rounded-2xl border border-purple-900/50 bg-purple-950/30 p-6 md:p-8">
      <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-1">
        {postType === "matchup" ? "Who wins?" : "Which one would you watch?"}
      </h3>
      <p className="text-gray-400 text-sm mb-6">
        {hasVoted ? "Tap your pick again to remove your vote." : "Vote to see what everyone else thinks."}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-stretch gap-3">
        {sideButton("a", sideA, pctA)}
        <span className="self-center justify-self-center text-gray-500 font-black text-sm uppercase tracking-widest">
          vs
        </span>
        {sideButton("b", sideB, pctB)}
      </div>

      {hasVoted && (
        <p className="mt-3 text-xs text-gray-500 uppercase tracking-widest font-bold">
          {total} {total === 1 ? "vote" : "votes"}
        </p>
      )}

      {/* Share */}
      <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-3">
        <span className="text-xs text-gray-500 uppercase tracking-widest font-bold mr-1">Share</span>
        <button
          type="button"
          onClick={shareWhatsApp}
          className="bg-green-600/20 hover:bg-green-600/40 text-green-300 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full border border-green-600/40 transition-colors"
        >
          WhatsApp
        </button>
        <button
          type="button"
          onClick={copyLink}
          className="bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full border border-white/10 transition-colors"
        >
          {copied ? "Link copied!" : "Copy link"}
        </button>
        {canNativeShare && (
          <button
            type="button"
            onClick={nativeShare}
            className="bg-purple-600/20 hover:bg-purple-600/40 text-purple-200 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full border border-purple-600/40 transition-colors"
          >
            More…
          </button>
        )}
      </div>
    </section>
  );
}