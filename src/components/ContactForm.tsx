"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Gets (or creates) a unique device ID, used only to limit spam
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

const inputClass =
  "w-full bg-gray-950 text-white px-4 py-3 rounded-lg border border-gray-800 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors placeholder-gray-600";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState(""); // real visitors never see or fill this
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Bots fill hidden fields. Pretend it worked and drop it.
    if (honeypot) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    setErrorText("");

    const { error } = await supabase.rpc("submit_contact_message", {
      p_name: name,
      p_email: email,
      p_subject: subject,
      p_message: message,
      p_session_id: getSessionId(),
    });

    if (error) {
      console.error("Contact form failed:", error);
      setErrorText(
        error.message.includes("rate limit")
          ? "You've sent a few messages recently. Please try again in an hour, or email us directly."
          : "Something went wrong sending your message. Please try again, or email us directly."
      );
      setStatus("error");
      return;
    }

    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setStatus("sent");
  };

  if (status === "sent") {
    return (
      <div className="bg-green-900/20 border border-green-500/40 rounded-2xl p-8 text-center">
        <h3 className="text-2xl font-black text-white mb-2">Message sent ✅</h3>
        <p className="text-gray-300 mb-6">
          Thanks for getting in touch. We read every message and will reply as soon as we can.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-sm font-bold uppercase tracking-widest text-pink-400 hover:text-pink-300"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="contact-name" className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
            Your name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="Your name"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
            Your email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
          Subject (optional)
        </label>
        <input
          id="contact-subject"
          type="text"
          maxLength={150}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={inputClass}
          placeholder="What is this about?"
        />
      </div>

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

      <div>
        <label htmlFor="contact-message" className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">
          Message
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={`${inputClass} resize-y`}
          placeholder="Write your message here..."
        />
        <p className="text-[10px] text-gray-600 mt-1">{message.length}/5000</p>
      </div>

      {status === "error" && (
        <p className="bg-red-900/30 border border-red-500/50 text-red-200 p-3 rounded-lg text-sm">
          {errorText}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg transition-colors disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}