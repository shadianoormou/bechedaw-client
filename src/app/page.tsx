import { Reveal } from "@/components/reveal";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Box,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { ListingCard } from "@/components/listing-card";
import { publicApi } from "@/lib/api";
import type { Category, Listing } from "@/lib/types";

export default async function HomePage() {
  let listings: Listing[] = [];
  let categories: Category[] = [];
  let testimonials: Awaited<ReturnType<typeof publicApi.testimonials>>["data"] = [];
  try {
    const [featuredResult, categoryResult, testimonialsResult] = await Promise.all([
      publicApi.featured(),
      publicApi.categories(),
      publicApi.testimonials(),
    ]);
    listings = featuredResult.data;
    categories = categoryResult.data.slice(0, 4);
    testimonials = testimonialsResult.data;
  } catch {
    /* The storefront shows a clear empty state until the service is reachable. */
  }

  return (
    <Reveal>
      <section className="home-hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <div className="hero-overline">
              <span className="hero-spark">
                <Sparkles size={13} />
              </span>{" "}
              A kinder kind of marketplace
            </div>
            <h1>
              Good things
              <br />
              <em>find new homes.</em>
            </h1>
            <p>
              Discover thoughtful pre-loved finds from people in your community.
              Buy with confidence, sell with purpose.
            </p>
            <div className="hero-buttons">
              <Link className="button button-lime" href="/register?intent=sell">
                Start selling <ArrowRight size={16} />
              </Link>
              <Link className="hero-secondary" href="/listings">
                Explore listings{" "}
                <span>
                  <ArrowUpRight size={16} />
                </span>
              </Link>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars">
                <span>A</span>
                <span>M</span>
                <span>S</span>
                <span>+</span>
              </div>
              <div>
                <div className="proof-stars">
                  <Star />
                  <Star />
                  <Star />
                  <Star />
                  <Star />
                </div>
                <small>Good finds, good neighbors.</small>
              </div>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-photo-main">
              <Image
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1500&q=90"
                alt="Warm, welcoming living space filled with well-loved furniture"
                fill
                priority
                sizes="(max-width: 980px) 100vw, 52vw"
              />
            </div>
            <div className="hero-photo-note">
              <span className="note-spark">
                <Sparkles size={17} />
              </span>
              <div>
                <strong>Every item has a next chapter.</strong>
                <small>Find yours in your neighborhood.</small>
              </div>
            </div>
            <div className="hero-burst">
              <span>better</span>
              <span>when</span>
              <b>shared</b>
              <ArrowDown size={18} />
            </div>
            <div className="hero-stamp">
              <span>find</span>
              <span>the good</span>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="container trust-inner">
          <span>
            <BadgeCheck size={18} /> Seller verified
          </span>
          <i />
          <span>
            <ShieldCheck size={18} /> Listings reviewed
          </span>
          <i />
          <span>
            <HeartHandshake size={18} /> Community first
          </span>
          <i />
          <span>
            <Box size={18} /> Second life goods
          </span>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Worth a closer look</span>
            <h2 className="section-title">
              Recently loved.
              <br />
              Ready for you.
            </h2>
          </div>
          <Link className="button button-light" href="/listings">
            View all finds <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="grid-4">
          {listings.slice(0, 4).map((item) => (
            <ListingCard
              key={item.id ?? item._id ?? item.title}
              listing={item}
            />
          ))}
        </div>
        {!listings.length && (
          <div className="empty-state">
            <h3>New finds are on their way.</h3>
            <p>Check back soon for approved community listings.</p>
          </div>
        )}
      </section>

      {testimonials.length > 0 && (
        <section className="section testimonial-section">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">From the community</span>
                <h2 className="section-title">Good words from good finds.</h2>
              </div>
              <p className="section-copy">Real feedback from buyers who gave something useful a second life.</p>
            </div>
            <div className="testimonial-grid">
              {testimonials.slice(0, 3).map((testimonial) => (
                <article className="testimonial-card" key={testimonial._id}>
                  <div className="testimonial-stars" aria-label={`${testimonial.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }, (_, index) => <Star key={index} fill={index < testimonial.rating ? "currentColor" : "none"} />)}
                  </div>
                  <p>“{testimonial.comment}”</p>
                  <strong>{testimonial.reviewerName}</strong>
                  <small>Buyer · {testimonial.listingTitle}</small>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="category-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">A place for everything</span>
              <h2 className="section-title">
                What are you
                <br />
                looking for?
              </h2>
            </div>
            <p className="section-copy">
              From practical upgrades to pieces that just make you smile. Browse
              the categories our community loves.
            </p>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <Link
                key={category.id ?? category._id ?? category.name}
                className={`category-tile category-${index + 1}`}
                href={`/listings?category=${encodeURIComponent(category.id ?? category._id ?? category.name)}`}
              >
                <Image
                  src={category.image}
                  alt=""
                  fill
                  sizes="(max-width: 680px) 100vw, 25vw"
                />
                <span className="category-shade" />
                <span className="category-count">0{index + 1}</span>
                <span className="category-name">
                  {category.name}
                  <ArrowUpRight size={17} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="story-band">
          <div className="story-image">
            <Image
              src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=90"
              alt="A carefully arranged home with objects ready to find a new owner"
              fill
              sizes="(max-width: 680px) 100vw, 45vw"
            />
          </div>
          <div className="story-copy">
            <span className="eyebrow">A better loop</span>
            <h2>
              Good for your home.
              <br />
              <em>Good for our home.</em>
            </h2>
            <p>
              Every resale keeps a useful thing in circulation and connects
              neighbors along the way. Bechedaw makes that exchange feel
              simpler, safer, and a little more human.
            </p>
            <Link className="button button-light" href="/about">
              Why Bechedaw exists <ArrowRight size={16} />
            </Link>
            <div className="story-numbers">
              <div>
                <strong>01</strong>
                <span>
                  Find a useful
                  <br />
                  second life
                </span>
              </div>
              <div>
                <strong>02</strong>
                <span>
                  Meet trusted
                  <br />
                  local sellers
                </span>
              </div>
              <div>
                <strong>03</strong>
                <span>
                  Pass good things
                  <br />
                  along
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="how-section">
        <div className="container">
          <div className="how-heading">
            <span className="eyebrow">Small steps, good finds</span>
            <h2 className="section-title">
              The simple way
              <br />
              to pass it on.
            </h2>
          </div>
          <div className="how-grid">
            <div>
              <span className="step-number">01</span>
              <h3>Make your space</h3>
              <p>Join as a buyer or apply to become a verified seller.</p>
            </div>
            <div>
              <span className="step-number">02</span>
              <h3>Find your thing</h3>
              <p>Browse thoughtfully or list an item ready for a new home.</p>
            </div>
            <div>
              <span className="step-number">03</span>
              <h3>Trade with trust</h3>
              <p>Checkout securely and follow the order in your dashboard.</p>
            </div>
            <div>
              <span className="step-number">04</span>
              <h3>Keep it moving</h3>
              <p>
                Receive your find, share a review, and pass good things along.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="benefits-wrap">
          <div>
            <span className="eyebrow">A more thoughtful marketplace</span>
            <h2 className="section-title">
              A little more
              <br />
              peace of mind.
            </h2>
            <p className="section-copy">
              People-powered, with the right checks built in.
            </p>
          </div>
          <div className="benefit-list">
            <div>
              <span>
                <BadgeCheck size={20} />
              </span>
              <div>
                <strong>Verified sellers</strong>
                <p>Seller applications are reviewed before they can list.</p>
              </div>
            </div>
            <div>
              <span>
                <ShieldCheck size={20} />
              </span>
              <div>
                <strong>Reviewed listings</strong>
                <p>Listings are checked before they appear in Browse.</p>
              </div>
            </div>
            <div>
              <span>
                <HeartHandshake size={20} />
              </span>
              <div>
                <strong>Community reviews</strong>
                <p>Buyers can rate their experience after delivery.</p>
              </div>
            </div>
            <div>
              <span>
                <Sparkles size={20} />
              </span>
              <div>
                <strong>Bechedaw Assistant</strong>
                <p>
                  Get a quick hand finding the right item from real listings.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="final-cta">
        <div className="container cta-inner">
          <div>
            <span className="eyebrow">Your next chapter starts here</span>
            <h2>
              Make room for
              <br />
              something good.
            </h2>
          </div>
          <div>
            <p>
              Find your next favorite, or let someone else fall in love with
              what you no longer need.
            </p>
            <Link className="button button-lime" href="/register">
              Join the community <ArrowRight size={16} />
            </Link>
          </div>
          <span className="cta-orbit">b.</span>
        </div>
      </section>
    </Reveal>
  );
}
