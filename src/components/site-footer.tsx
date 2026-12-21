import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link href="/" className="brand footer-logo">
            <span className="brand-mark">b.</span>
            <span>
              bechedaw<span className="brand-dot">.</span>
            </span>
          </Link>
          <p>
            Good finds deserve a second life. Discover thoughtful pre-loved
            goods from people in your community.
          </p>
          <div className="socials">
            <a href="https://x.com" aria-label="X">
              <b>𝕏</b>
            </a>
            <a href="https://instagram.com" aria-label="Instagram">
              <b>◎</b>
            </a>
            <a href="https://linkedin.com" aria-label="LinkedIn">
              <b>in</b>
            </a>
          </div>
        </div>
        <div className="footer-links">
          <strong>Explore</strong>
          <Link href="/listings">Browse listings</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/register">Start selling</Link>
        </div>
        <div className="footer-links">
          <strong>Bechedaw</strong>
          <Link href="/about">Our story</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/terms">Terms & privacy</Link>
        </div>
        <div className="newsletter">
          <span className="eyebrow">A little good news</span>
          <h3>Finds worth keeping.</h3>
          <p>One thoughtful note when something lovely lands.</p>
          <form action="/contact">
            <input
              type="email"
              placeholder="Your email address"
              aria-label="Email address"
            />
            <button type="submit" aria-label="Contact the team">
              <ArrowUpRight size={18} />
            </button>
          </form>
          <small>Newsletter subscription is coming soon.</small>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 Bechedaw. Made for finding the good stuff.</span>
        <span>Second-hand, first choice.</span>
      </div>
    </footer>
  );
}
