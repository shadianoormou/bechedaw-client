import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
export default function PaymentCancelPage() {
  return (
    <div className="container payment-state page-shell">
      <span className="payment-icon payment-cancel-icon">
        <RefreshCw size={24} />
      </span>
      <span className="eyebrow">Checkout paused</span>
      <h1>Your find is still here.</h1>
      <p>
        No payment was confirmed. You can return to the listing and try checkout
        again when you’re ready.
      </p>
      <div className="payment-actions">
        <Link className="button button-coral" href="/listings">
          <ArrowLeft size={15} /> Back to browsing
        </Link>
        <Link className="soft-link" href="/dashboard/user/orders">
          View my orders
        </Link>
      </div>
    </div>
  );
}
