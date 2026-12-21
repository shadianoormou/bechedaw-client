import type { Metadata } from "next";
import { FileText } from "lucide-react";
export const metadata: Metadata = { title: "Terms & privacy" };
export default function TermsPage() {
  return (
    <div className="page-shell">
      <article className="container policy-page">
        <span className="eyebrow">
          <FileText size={14} /> Clear, kind, and fair
        </span>
        <h1>Terms & privacy.</h1>
        <p className="policy-lead">
          Bechedaw is a community marketplace. These short principles explain
          how the service should be used and how account information is handled.
        </p>
        <section>
          <h2>Marketplace use</h2>
          <p>
            Use accurate listing details, offer only items you may lawfully
            sell, and communicate respectfully. Listings may be reviewed or
            removed when they breach these standards.
          </p>
        </section>
        <section>
          <h2>Accounts and trust</h2>
          <p>
            Keep your sign-in details private. Sellers need approval before
            listing. Buyers should review item details and delivery information
            before completing checkout.
          </p>
        </section>
        <section>
          <h2>Payments and orders</h2>
          <p>
            Checkout is processed by the configured payment provider. Bechedaw
            records order and payment status after receiving and verifying
            provider events.
          </p>
        </section>
        <section>
          <h2>Personal information</h2>
          <p>
            Account details, order information, and support messages are used to
            operate the marketplace. Access is limited by account role and is
            not included in public listings.
          </p>
        </section>
        <section>
          <h2>Contact</h2>
          <p>
            For questions or requests, use the contact page so the support team
            can follow up.
          </p>
        </section>
        <small>
          Last updated: December 2026 · This project is a student assignment and
          its production terms should be reviewed before public launch.
        </small>
      </article>
    </div>
  );
}
