import Link from "next/link";
import { ArrowLeft } from "lucide-react";
export default function NotFound() {
  return (
    <div className="container empty-state page-shell">
      <span className="eyebrow">A page out of place</span>
      <h1>That corner isn’t here.</h1>
      <p>The link may have moved or the listing may have found a new home.</p>
      <Link className="button" href="/listings">
        <ArrowLeft size={15} /> Explore listings
      </Link>
    </div>
  );
}
