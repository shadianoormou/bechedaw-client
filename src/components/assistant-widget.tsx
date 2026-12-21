"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUp, Bot, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { publicApi } from "@/lib/api";
import { money } from "@/lib/format";
import type { Listing } from "@/lib/types";

type ChatItem = {
  role: "assistant" | "user";
  text: string;
  listings?: Listing[];
};

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<ChatItem[]>([
    {
      role: "assistant",
      text: "Hi! Tell me what you’re looking for and I’ll search Bechedaw’s approved listings.",
    },
  ]);

  async function send(value = message) {
    const prompt = value.trim();
    if (!prompt || loading) return;
    setItems((current) => [...current, { role: "user", text: prompt }]);
    setMessage("");
    setLoading(true);
    try {
      const result = await publicApi.chat(prompt);
      setItems((current) => [
        ...current,
        {
          role: "assistant",
          text: result.data.answer,
          listings: result.data.listings,
        },
      ]);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Assistant is unavailable right now.",
      );
      setItems((current) => [
        ...current,
        {
          role: "assistant",
          text: "I’m having trouble reaching the marketplace right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button className="assistant-launch" onClick={() => setOpen(true)}>
          <span className="assistant-launch-icon">
            <Sparkles size={17} />
          </span>
          <span>Ask Bechedaw</span>
          <span className="assistant-online" />
        </button>
      )}
      {open && (
        <section className="assistant-panel" aria-label="Bechedaw Assistant">
          <header className="assistant-head">
            <span className="assistant-avatar">
              <Bot size={20} />
            </span>
            <div>
              <strong>Bechedaw Assistant</strong>
              <small>
                <span className="assistant-online" /> Grounded in marketplace
                listings
              </small>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant">
              <X size={18} />
            </button>
          </header>
          <div className="assistant-messages">
            {items.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`assistant-message ${item.role}`}
              >
                {item.text}
                {item.listings?.length ? (
                  <div className="assistant-results">
                    {item.listings.map((listing, itemIndex) => (
                      <Link href={`/listings/${listing.id??listing._id}`}
                        key={listing.id ?? itemIndex}
                        className="assistant-result"
                      >
                        <div>
                          <b>{listing.title}</b>
                          <small>
                            {listing.location} · {listing.condition}
                          </small>
                        </div>
                        <strong>{money(listing.price)}</strong>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {loading && (
              <div className="assistant-message assistant typing">
                <i />
                <i />
                <i />
              </div>
            )}
          </div>
          {items.length === 1 && (
            <div className="assistant-prompts">
              <button
                onClick={() =>
                  void send("I need a used phone under 30,000 BDT in Dhaka")
                }
              >
                Find a phone
              </button>
              <button onClick={() => void send("How do I start selling?")}>
                How selling works
              </button>
            </div>
          )}
          <form
            className="assistant-input"
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
          >
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about a find…"
              aria-label="Message the assistant"
            />
            <button disabled={!message.trim() || loading} aria-label="Send">
              <ArrowUp size={17} />
            </button>
          </form>
          <p className="assistant-footnote">
            Recommendations come from approved listings. Always review the item
            details before buying.
          </p>
        </section>
      )}
    </>
  );
}
