import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";
import { CheckoutButton } from "@/components/checkout-button";
import { publicApi } from "@/lib/api";
import { demoListings } from "@/lib/demo";
import { money } from "@/lib/format";
import type { Listing } from "@/lib/types";

async function getListing(id: string): Promise<Listing | undefined> {
  if (id.startsWith("demo-")) return demoListings.find(item => item.id === id);
  try { return (await publicApi.listing(id)).data; } catch { return undefined; }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params; const listing = await getListing(id);
  return { title: listing?.title ?? "Listing not found", description: listing?.description };
}

export default async function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const listing = await getListing(id);
  if (!listing) return <div className="container empty-state page-shell"><span>We couldn’t find that listing</span><h1>This find has moved on.</h1><Link className="button" href="/listings">Browse all finds <ArrowRight size={15} /></Link></div>;
  return <div className="page-shell"><div className="container"><Link className="back-link" href="/listings"><ArrowLeft size={15} /> Back to browsing</Link><div className="detail-layout"><div className="detail-gallery"><div className="detail-main-image"><Image src={listing.images?.[0] ?? "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1300&q=85"} alt={listing.title} fill priority sizes="(max-width: 800px) 100vw, 60vw" /></div><div className="detail-image-caption"><Sparkles size={15} /> A good find, ready for a new story.</div></div><section className="detail-info"><span className="eyebrow">{listing.categoryName ?? "Community find"}</span><h1>{listing.title}</h1><div className="detail-location"><MapPin size={15} /> {listing.location} <span>·</span> {listing.condition}</div><strong className="detail-price">{money(listing.price)}</strong><p className="detail-description">{listing.description}</p><div className="seller-card"><span className="seller-avatar">{listing.seller?.name?.[0] ?? "B"}</span><div><small>Listed by</small><strong>{listing.seller?.businessName ?? listing.seller?.name ?? "A Bechedaw seller"}</strong><span><Star size={12} fill="currentColor" /> Verified community seller</span></div></div><div className="detail-assurance"><ShieldCheck size={18} /><span><strong>Buy with confidence</strong><small>Payments are verified securely. Your order updates live in your dashboard.</small></span></div><CheckoutButton listingId={listing.id ?? listing._id ?? ""} /><p className="detail-smallprint">Please check the photos and seller details before checkout.</p></section></div></div></div>;
}
