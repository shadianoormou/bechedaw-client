"use client";

import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { protectedApi } from "@/lib/api";

export function MessageSellerButton({ sellerId, listingId }: { sellerId?: string; listingId: string }) {
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  if (!sellerId) return null;
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    try {
      await protectedApi.post("/api/messages", { recipientId: sellerId, listingId, body });
      setBody("");
      setOpen(false);
      toast.success("Message sent to the seller.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send message.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="message-seller">
      <button className="button button-ghost" onClick={() => setOpen((value) => !value)} type="button">
        <MessageCircle size={16} /> Message seller
      </button>
      {open && (
        <form onSubmit={send} className="message-composer">
          <textarea value={body} onChange={(event) => setBody(event.target.value)} minLength={1} maxLength={2000} placeholder="Ask a question about this find…" required />
          <button className="button" disabled={busy}>{busy ? "Sending…" : <><Send size={15} /> Send message</>}</button>
        </form>
      )}
    </div>
  );
}
