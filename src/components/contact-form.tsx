"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/contact`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name, email, message }),
        },
      );
      const payload = await response.json();
      if (!response.ok)
        throw new Error(payload.message ?? "Message could not be saved.");
      toast.success("Your note is with the team. Thank you.");
      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not send your note.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="contact-form" onSubmit={submit}>
      <label>
        Your name
        <input
          required
          minLength={2}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="How should we greet you?"
        />
      </label>
      <label>
        Email address
        <input
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
        />
      </label>
      <label>
        What’s on your mind?
        <textarea
          required
          minLength={10}
          maxLength={2000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Tell us a little about it…"
        />
      </label>
      <button className="button button-coral" disabled={busy}>
        {busy ? "Sending…" : "Send your note"}
        <ArrowRight size={16} />
      </button>
      <small>
        Your message is stored privately for the marketplace support team.
      </small>
    </form>
  );
}
