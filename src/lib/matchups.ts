// src/lib/matchups.ts
export type PostType = "news" | "matchup" | "comparison";

export const isVersus = (type: string | null | undefined) =>
  type === "matchup" || type === "comparison";

// Pulls the two sides out of a title like "Madara vs Gojo"
// or "Demons of the Shadow Realm vs Black Torch, which one should you watch?"
export function guessSides(title: string): { a: string; b: string } | null {
  const cleaned = (title || "").replace(/^\s*(matchup|comparison)\s*[:\-–—]?\s*/i, "");
  const match = cleaned.match(/^(.+?)\s+vs\.?\s+(.+?)(?:\s*[,:?|–—].*)?$/i);
  if (!match) return null;
  const a = match[1].trim();
  const b = match[2].trim();
  return a && b ? { a, b } : null;
}

// Uses the sides saved on the post, or falls back to reading them from the title
export function getSides(post: { title: string; side_a?: string | null; side_b?: string | null }) {
  const a = post.side_a?.trim();
  const b = post.side_b?.trim();
  if (a && b) return { a, b };
  return guessSides(post.title);
}

export function votePercents(votesA: number, votesB: number) {
  const total = votesA + votesB;
  if (total === 0) return { a: 0, b: 0, total: 0 };
  const a = Math.round((votesA / total) * 100);
  return { a, b: 100 - a, total };
}