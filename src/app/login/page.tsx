import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
export const metadata: Metadata = { title: "Log in" };
export default function LoginPage() {
  return (
    <div className="auth-page">
      <Suspense fallback={<div className="auth-card">Loading…</div>}>
        <AuthForm mode="login" googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)} />
      </Suspense>
    </div>
  );
}
