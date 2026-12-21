import Link from "next/link";
import { ShieldAlert } from "lucide-react";
export default function UnauthorizedPage() {
  return (
    <div className="container empty-state page-shell">
      <span className="error-icon">
        <ShieldAlert size={23} />
      </span>
      <span className="eyebrow">This space is restricted</span>
      <h1>You don’t have access here.</h1>
      <p>Sign in with the right account or return to browsing.</p>
      <Link className="button" href="/">
        Back to Bechedaw
      </Link>
    </div>
  );
}
