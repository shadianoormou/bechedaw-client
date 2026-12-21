import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
export const metadata: Metadata = { title: "Our story" };
export default function AboutPage() {
  return (
    <div className="page-shell">
      <section className="container about-hero">
        <div>
          <span className="eyebrow">
            <Leaf size={14} /> A little more thoughtful
          </span>
          <h1>
            Good things deserve <em>another story.</em>
          </h1>
          <p>
            Bechedaw is a community marketplace built around the simple belief
            that the next good thing in your life might already be in someone
            else’s home.
          </p>
          <Link className="button button-coral" href="/listings">
            Find your next good thing <ArrowRight size={16} />
          </Link>
        </div>
        <div className="about-image">
          <Image
            fill
            priority
            sizes="(max-width: 800px) 100vw, 45vw"
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=88"
            alt="A warm independent neighborhood shop"
          />
        </div>
      </section>
      <section className="about-values container">
        <div>
          <span className="value-icon">
            <HeartHandshake size={20} />
          </span>
          <span className="eyebrow">Community first</span>
          <h2>Good finds bring people closer.</h2>
          <p>
            Every exchange is a chance to meet a neighbor and make something
            useful again.
          </p>
        </div>
        <div>
          <span className="value-icon">
            <ShieldCheck size={20} />
          </span>
          <span className="eyebrow">Trust, thoughtfully</span>
          <h2>Care belongs in every detail.</h2>
          <p>
            Seller approval, listing review, and verified checkout help our
            community trade with confidence.
          </p>
        </div>
        <div>
          <span className="value-icon">
            <Sparkles size={20} />
          </span>
          <span className="eyebrow">A lighter footprint</span>
          <h2>Keep good things in use.</h2>
          <p>
            When a quality item finds a new home, less goes to waste and more
            gets loved.
          </p>
        </div>
      </section>
      <section className="about-cta">
        <div className="container">
          <span className="eyebrow">Come find your people</span>
          <h2>Pass something good along.</h2>
          <Link className="button button-lime" href="/register?intent=sell">
            Open your shop <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
