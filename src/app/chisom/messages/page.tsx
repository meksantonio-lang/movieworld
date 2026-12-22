"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function AdminMessagesPage() {
  const router = useRouter();
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/chisom/login");
      } else {
        setIsLoadingAuth(false);
        fetchMessages();
      }
    };
    checkUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const fetchMessages = async () => {
    setIsLoading(true);
    setLoadError(false);
    const { data, error } = await supabase
      .from("contact_messages")
      .select("id, name, email, subject, message, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      console.error("Failed to load messages:", error);
      setLoadError(true);
    } else {
      setMessages(data || []);
    }
    setIsLoading(false);
  };

  const handleToggleRead = async (item: ContactMessage) => {
    // An update the database refuses can return no error but also no rows, so check both
    const { data, error } = await supabase
      .from("contact_messages")
      .update({ is_read: !item.is_read })
      .eq("id", item.id)
      .select("id");

    if (!error && data && data.length > 0) {
      setMessages(messages.map((m) => (m.id === item.id ? { ...m, is_read: !item.is_read } : m)));
    } else {
      alert("Failed to update the message.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this message permanently?")) return;

    const { data, error } = await supabase.from("contact_messages").delete().eq("id", id).select("id");
    if (!error && data && data.length > 0) {
      setMessages(messages.filter((m) => m.id !== id));
    } else {
      alert("Failed to delete the message.");
    }
  };

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-purple-500 font-bold tracking-widest uppercase">
        Verifying Access...
      </div>
    );
  }

  const unreadCount = messages.filter((m) => !m.is_read).length;
  const shown = filter === "unread" ? messages.filter((m) => !m.is_read) : messages;

  return (
    <main className="min-h-screen bg-gray-950 text-white px-4 md:px-8 py-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-white/5 pb-6">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-widest">Messages</h1>
            <p className="text-gray-400 text-sm mt-1">
              {unreadCount} unread · {messages.length} total
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-gray-900 rounded-lg p-1 border border-gray-800">
              <button
                onClick={() => setFilter("all")}
                className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-widest transition-colors ${filter === "all" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}
              >
                All
              </button>
              <button
                onClick={() => setFilter("unread")}
                className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-widest transition-colors ${filter === "unread" ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}
              >
                Unread
              </button>
            </div>
            <button onClick={fetchMessages} className="text-xs text-gray-400 hover:text-white uppercase font-bold tracking-widest">
              Refresh
            </button>
            <Link href="/chisom/dashboard" className="text-xs text-purple-400 hover:text-purple-300 uppercase font-bold tracking-widest">
              ← Dashboard
            </Link>
          </div>
        </div>

        {isLoading ? (
          <p className="text-gray-500 animate-pulse">Loading messages...</p>
        ) : loadError ? (
          <p className="text-red-300">Couldn&apos;t load messages. Check that the contact_messages table exists and that you are listed as an admin.</p>
        ) : shown.length === 0 ? (
          <p className="text-gray-500 italic">{filter === "unread" ? "No unread messages." : "No messages yet."}</p>
        ) : (
          <div className="space-y-4">
            {shown.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-5 ${m.is_read ? "bg-gray-900 border-white/5" : "bg-purple-950/30 border-purple-500/40"}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {!m.is_read && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-pink-600 text-white">New</span>
                      )}
                      <span className="font-bold text-white">{m.name}</span>
                      <span className="text-gray-400 text-sm break-all">&lt;{m.email}&gt;</span>
                    </div>
                    <p className="text-gray-300 font-medium mt-1">{m.subject || "(no subject)"}</p>
                  </div>
                  <span className="text-xs text-gray-500 shrink-0">
                    {new Date(m.created_at).toLocaleString()}
                  </span>
                </div>

                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap break-words">{m.message}</p>

                <div className="flex flex-wrap items-center gap-5 mt-4 pt-4 border-t border-white/5">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message to MovieWrld"}`)}`}
                    className="text-xs font-bold uppercase tracking-widest text-pink-400 hover:text-pink-300"
                  >
                    Reply
                  </a>
                  <button
                    onClick={() => handleToggleRead(m)}
                    className="text-xs font-bold uppercase tracking-widest text-yellow-400 hover:text-yellow-300"
                  >
                    {m.is_read ? "Mark unread" : "Mark read"}
                  </button>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="text-xs font-bold uppercase tracking-widest text-red-500 hover:text-red-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}