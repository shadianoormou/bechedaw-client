"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { toast } from "sonner";
import { protectedApi } from "@/lib/api";

export function CheckoutButton({ listingId }: { listingId: string }) {
  const [busy, setBusy] = useState(false);
  const [address, setAddress] = useState("");
  const router = useRouter();
  async function checkout() {
    if (!listingId || listingId.startsWith("demo-")) {
      toast.error("Sign in and browse live listings to check out.");
      router.push("/login");
      return;
    }
    if (address.trim().length < 8) {
      toast.error("Enter your delivery address first.");
      return;
    }
    setBusy(true);
    try {
      const result = await protectedApi.checkout(listingId, address);
      window.location.assign(result.data.checkoutUrl);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Checkout could not start.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="checkout-box">
      <p className="muted">
        Demo checkout uses sandbox payments. No real money is charged.
      </p>
      <label>
        <MapPin size={15} />
        <input
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="Delivery address"
        />
      </label>
      <button
        className="button button-coral checkout-button"
        disabled={busy}
        onClick={() => void checkout()}
      >
        {busy ? "Preparing checkout…" : "Buy now"}
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
