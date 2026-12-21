import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Listing } from "@/lib/types";
import { idOf } from "@/lib/types";
import { money } from "@/lib/format";

export function ListingCard({ listing }: { listing: Listing }) {
  const id = idOf(listing);
  return (
    <article className="listing-card">
      <Link className="listing-image" href={`/listings/${id}`}>
        <Image unoptimized
          src={listing.images?.[0] || fallbackImage}
          alt={listing.title}
          fill
          sizes="(max-width: 680px) 100vw, (max-width: 980px) 50vw, 25vw"
        />
        {listing.isFeatured && (
          <span className="featured-tag">Community pick</span>
        )}
        <span className="condition-tag">{listing.condition}</span>
      </Link>
      <div className="listing-card-content">
        <div className="listing-kicker">
          <span>{listing.categoryName ?? "Pre-loved"}</span>
          <span>
            <MapPin size={13} />
            {listing.location}
          </span>
        </div>
        <Link href={`/listings/${id}`} className="listing-title">
          {listing.title}
        </Link>
        <p className="listing-description">{listing.description}</p>
        <div className="listing-card-bottom">
          <strong>{money(listing.price)}</strong>
          <Link
            href={`/listings/${id}`}
            aria-label={`View ${listing.title}`}
            className="circle-arrow"
          >
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}

const fallbackImage =
  "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=85";
