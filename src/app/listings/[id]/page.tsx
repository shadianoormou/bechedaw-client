import {ListingGallery} from "@/components/listing-gallery";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";
import { SaveListing } from "@/components/save-listing";
import { MessageSellerButton } from "@/components/message-seller-button";
import { CheckoutButton } from "@/components/checkout-button";
import { publicApi } from "@/lib/api";
import { money } from "@/lib/format";
import type { Listing } from "@/lib/types";

async function getListing(id: string): Promise<Listing | undefined> {
  try {
    return (await publicApi.listing(id)).data;
  } catch {
    return undefined;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListing(id);
  return {
    title: listing?.title ?? "Listing not found",
    description: listing?.description,
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getListing(id);
  if (!listing) notFound();
  return (
    <div className="page-shell">
      <div className="container">
        <Link className="back-link" href="/listings">
          <ArrowLeft size={15} /> Back to browsing
        </Link>
        <div className="detail-layout">
          <div className="detail-gallery">
            <ListingGallery images={listing.images} title={listing.title}/>
            <div className="detail-image-caption">
              <Sparkles size={15} /> A good find, ready for a new story.
            </div>
          </div>
          <section className="detail-info">
            <span className="eyebrow">
              {listing.categoryName ?? "Community find"}
            </span>
            <h1>{listing.title}</h1>
            <div className="detail-location">
              <MapPin size={15} /> {listing.location} <span>·</span>{" "}
              {listing.condition}
            </div>
            <strong className="detail-price">{money(listing.price)}</strong>
            <p className="detail-description">{listing.description}</p>
            <div className="seller-card">
              <span className="seller-avatar">
                {listing.seller?.name?.[0] ?? "B"}
              </span>
              <div>
                <small>Listed by</small>
                <strong>
                  {listing.seller?.businessName ??
                    listing.seller?.name ??
                    "A Bechedaw seller"}
                </strong>
                <span>
                  <Star size={12} fill="currentColor" /> {listing.averageRating ? `${listing.averageRating.toFixed(1)} / 5 from buyers` : "Seller approved"}
                </span>
              </div>
            </div>
            <div className="detail-assurance">
              <ShieldCheck size={18} />
              <span>
                <strong>Buy with confidence</strong>
                <small>
                  Payments are verified securely. Your order updates live in
                  your dashboard.
                </small>
              </span>
            </div>
            <CheckoutButton listingId={listing.id ?? listing._id ?? ""} />
            <SaveListing listingId={listing.id ?? listing._id ?? ""} />
            <MessageSellerButton sellerId={listing.seller?.id ?? listing.sellerId} listingId={listing.id ?? listing._id ?? ""} />
            <p className="detail-smallprint">
              Please check the photos and seller details before checkout.
            </p>
          </section>
        </div>
        {!!listing.reviews?.length&&<section className="dashboard-panel listing-reviews"><span className="eyebrow">Community feedback</span><h2>What buyers are saying.</h2>{listing.reviews.map(review=><article key={review._id}><strong>{review.rating} / 5 stars</strong><p>{review.comment}</p></article>)}</section>}
      </div>
    </div>
  );
}
