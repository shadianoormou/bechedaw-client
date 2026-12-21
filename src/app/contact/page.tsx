import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
export const metadata: Metadata = { title: "Contact the team" };
export default function ContactPage() {
  return (
    <div className="page-shell">
      <div className="container contact-layout">
        <div className="contact-intro">
          <span className="eyebrow">We’re here to help</span>
          <h1>Let’s talk about the good stuff.</h1>
          <p>
            Questions about a listing, your account, or how the marketplace
            works? Send the team a note.
          </p>
          <div className="contact-aside">
            <strong>A thoughtful reply takes a little time.</strong>
            <span>
              Our community team usually responds within two business days.
            </span>
          </div>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
