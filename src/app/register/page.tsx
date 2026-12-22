import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
export const metadata: Metadata = { title: "Join Bechedaw" };
export default function RegisterPage() {
  return (
    <div className="auth-page">
      <Suspense fallback={<div className="auth-card">Loading…</div>}>
        <AuthForm mode="register" googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)} />
      </Suspense>
    </div>
  );
}
