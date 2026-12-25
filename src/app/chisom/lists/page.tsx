"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { getAllLists, GROUP_LABELS, GROUP_ORDER } from "@/lib/lists";

const MAX_NOTE = 3000;

interface SavedNote {
  note: string;
  updated_at: string;
}

export default function AdminListNotesPage() {
  const router = useRouter();
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [saved, setSaved] = useState<Record<string, SavedNote>>({}); // what's published
  const [drafts, setDrafts] = useState<Record<string, string>>({}); // what's in the boxes
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, string>>({});

  const lists = getAllLists();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/chisom/login");
      } else {
        setIsLoadingAuth(false);
        fetchNotes();
      }
    };
    checkUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const fetchNotes = async () => {
    setIsLoading(true);
    setLoadError(false);

    const { data, error } = await supabase.from("list_notes").select("slug, note, updated_at");

    if (error) {
      console.error("Failed to load list notes:", error);
      setLoadError(true);
    } else {
      const savedMap: Record<string, SavedNote> = {};
      const draftMap: Record<string, string> = {};
      for (const row of data || []) {
        savedMap[row.slug] = { note: row.note, updated_at: row.updated_at };
        draftMap[row.slug] = row.note;
      }
      setSaved(savedMap);
      setDrafts(draftMap);
    }
    setIsLoading(false);
  };

  const setMessage = (slug: string, text: string) =>
    setMessages((prev) => ({ ...prev, [slug]: text }));

  const handleSave = async (slug: string) => {
    const text = (drafts[slug] || "").trim();
    if (!text) return;

    setBusySlug(slug);
    setMessage(slug, "");

    // An update the database refuses can return no error but also no rows, so check both
    const { data, error } = await supabase
      .from("list_notes")
      .upsert({ slug, note: text, updated_at: new Date().toISOString() }, { onConflict: "slug" })
      .select("slug, note, updated_at");

    if (error || !data || data.length === 0) {
      setMessage(slug, `Error: ${error?.message || "The note was not saved."}`);
    } else {
      setSaved((prev) => ({ ...prev, [slug]: { note: data[0].note, updated_at: data[0].updated_at } }));
      setDrafts((prev) => ({ ...prev, [slug]: data[0].note }));
      setMessage(slug, "✅ Saved. It's live on the list page.");
    }
    setBusySlug(null);
  };

  const handleClear = async (slug: string) => {
    if (!window.confirm("Remove this editor's note from the list page?")) return;

    setBusySlug(slug);
    setMessage(slug, "");

    const { data, error } = await supabase.from("list_notes").delete().eq("slug", slug).select("slug");

    if (error || !data || data.length === 0) {
      setMessage(slug, `Error: ${error?.message || "The note was not removed."}`);
    } else {
      setSaved((prev) => {
        const next = { ...prev };
        delete next[slug];
        return next;
      });
      setDrafts((prev) => ({ ...prev, [slug]: "" }));
      setMessage(slug, "Note removed.");
    }
    setBusySlug(null);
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
            <h1 className="text-3xl font-black uppercase tracking-widest">List Notes</h1>
            <p className="text-gray-400 text-sm mt-1 max-w-xl">
              A short note in your own voice shows at the top of each ranked list. Plain text; a blank line starts a
              new paragraph.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={fetchNotes} className="text-xs text-gray-400 hover:text-white uppercase font-bold tracking-widest">
              Refresh
            </button>
            <Link href="/chisom/dashboard" className="text-xs text-purple-400 hover:text-purple-300 uppercase font-bold tracking-widest">
              ← Dashboard
            </Link>
          </div>
        </div>

        {isLoading ? (
          <p className="text-gray-500 animate-pulse">Loading notes...</p>
        ) : loadError ? (
          <p className="text-red-300">
            Couldn&apos;t load the notes. Check that the list_notes table exists in Supabase.
          </p>
        ) : (
          <div className="space-y-12">
            {GROUP_ORDER.map((group) => {
              const groupLists = lists.filter((list) => list.group === group);
              if (groupLists.length === 0) return null;

              return (
                <section key={group}>
                  <h2 className="text-xl font-black uppercase tracking-wider text-purple-400 mb-4">
                    {GROUP_LABELS[group]}
                  </h2>
                  <div className="space-y-6">
                    {groupLists.map((list) => {
                      const draft = drafts[list.slug] ?? "";
                      const savedNote = saved[list.slug];
                      const hasChanges = draft !== (savedNote?.note ?? "");
                      const busy = busySlug === list.slug;
                      const message = messages[list.slug];

                      return (
                        <div key={list.slug} className="bg-gray-900 rounded-xl border border-white/5 p-5">
                          <div className="flex flex-wrap items-center gap-3 mb-3">
                            <h3 className="font-bold text-white">{list.title}</h3>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                                savedNote
                                  ? "bg-green-900/30 text-green-300 border-green-700/40"
                                  : "bg-gray-800 text-gray-400 border-gray-700"
                              }`}
                            >
                              {savedNote ? "Has a note" : "No note yet"}
                            </span>
                            {hasChanges && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-yellow-900/40 text-yellow-300 border border-yellow-700/40">
                                Unsaved changes
                              </span>
                            )}
                            <Link
                              href={`/lists/${list.slug}`}
                              target="_blank"
                              className="text-xs text-purple-400 hover:text-purple-300 ml-auto"
                            >
                              View page ↗
                            </Link>
                          </div>

                          <textarea
                            value={draft}
                            onChange={(e) => setDrafts((prev) => ({ ...prev, [list.slug]: e.target.value }))}
                            maxLength={MAX_NOTE}
                            rows={6}
                            placeholder="Your take on this list: what stands out, your own pick, what to watch first..."
                            className="w-full bg-gray-950 text-white text-sm px-4 py-3 rounded-lg border border-gray-800 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors resize-y placeholder-gray-600"
                          />
                          <div className="flex flex-wrap items-center gap-4 mt-3">
                            <button
                              onClick={() => handleSave(list.slug)}
                              disabled={busy || !draft.trim() || !hasChanges}
                              className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold py-2 px-6 rounded-lg transition-colors disabled:opacity-50"
                            >
                              {busy ? "Working..." : "Save note"}
                            </button>
                            {hasChanges && (
                              <button
                                onClick={() => setDrafts((prev) => ({ ...prev, [list.slug]: savedNote?.note ?? "" }))}
                                disabled={busy}
                                className="text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white"
                              >
                                Revert
                              </button>
                            )}
                            {savedNote && (
                              <button
                                onClick={() => handleClear(list.slug)}
                                disabled={busy}
                                className="text-xs font-bold uppercase tracking-widest text-red-500 hover:text-red-400"
                              >
                                Clear note
                              </button>
                            )}
                            <span className="text-[10px] text-gray-600 ml-auto">
                              {draft.length}/{MAX_NOTE}
                              {savedNote && ` · last saved ${new Date(savedNote.updated_at).toLocaleDateString()}`}
                            </span>
                          </div>
                          {message && (
                            <p className={`text-sm mt-3 ${message.startsWith("Error") ? "text-red-300" : "text-green-300"}`}>
                              {message}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}