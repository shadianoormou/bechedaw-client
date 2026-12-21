"use client";
import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { protectedApi } from "@/lib/api";
export function SaveListing({ listingId }: { listingId: string }) {
  const [saved, setSaved] = useState(false);
  return (
    <button
      className="button button-light save-listing"
      onClick={async () => {
        try {
          if (saved)
            await protectedApi.delete(`/api/account/wishlist/${listingId}`);
          else
            await protectedApi.post(`/api/account/wishlist/${listingId}`, {});
          setSaved(!saved);
          toast.success(
            saved ? "Removed from saved finds." : "Saved for later.",
          );
        } catch (e) {
          toast.error((e as Error).message);
        }
      }}
    >
      <Heart size={15} fill={saved ? "currentColor" : "none"} />
      {saved ? "Saved to your finds" : "Save for later"}
    </button>
  );
}
