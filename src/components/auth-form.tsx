"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { protectedApi } from "@/lib/api";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter(); const params = useSearchParams(); const selling = params.get("intent") === "sell";
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [showPassword, setShowPassword] = useState(false); const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (mode === "register" && name.trim().length < 2) return toast.error("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Enter a valid email address.");
    if (password.length < 6) return toast.error("Your password must be at least 6 characters.");
    setLoading(true);
    try {
      if (mode === "login") {
        const result = await authClient.signIn.email({ email, password });
        if (result.error) throw new Error(result.error.message ?? "Could not sign in.");
      } else {
        const result = await authClient.signUp.email({ name: name.trim(), email, password });
        if (result.error) throw new Error(result.error.message ?? "Could not create your account.");
        if (selling) {
          sessionStorage.setItem("bechedaw-seller-application", "1");
          router.push("/dashboard/user/become-seller"); return;
        }
      }
      const profile = await protectedApi.me();
      const role = profile.data.role;
      toast.success(mode === "login" ? "Welcome back." : "Your account is ready.");
      router.push(role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/user"); router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }
  return <div className="auth-card"><div className="auth-icon"><Leaf size={19} /></div><span className="eyebrow">{mode === "login" ? "Welcome back" : selling ? "Start your shop" : "A better way to find"}</span><h1>{mode === "login" ? "Come on in." : selling ? "Let’s grow something good." : "Find your people."}</h1><p>{mode === "login" ? "Your next good find is waiting." : selling ? "Create your account first, then send your seller application for review." : "Join a community that gives good things another life."}</p>
    <form onSubmit={submit} className="auth-fields">{mode === "register" && <label><UserRound size={16} /><input autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="Your name" /></label>}<label><Mail size={16} /><input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Email address" /></label><label><LockKeyhole size={16} /><input type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={event => setPassword(event.target.value)} placeholder="Password (6+ characters)" /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></label><button className="button button-coral auth-submit" disabled={loading}>{loading ? "One moment…" : mode === "login" ? "Log in" : "Create account"}<ArrowRight size={16} /></button></form><div className="auth-switch">{mode === "login" ? <>New to Bechedaw? <Link href={`/register${selling ? "?intent=sell" : ""}`}>Create an account</Link></> : <>Already part of the community? <Link href={`/login${selling ? "?intent=sell" : ""}`}>Log in</Link></>}</div><small className="auth-note">By continuing, you agree to our <Link href="/terms">Terms and privacy policy</Link>.</small></div>;
}
