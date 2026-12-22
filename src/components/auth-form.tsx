"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { protectedApi } from "@/lib/api";

export function AuthForm({ mode, googleEnabled = false }: { mode: "login" | "register"; googleEnabled?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [selling, setSelling] = useState(params.get("intent") === "sell");
  const [image, setImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (mode === "register" && name.trim().length < 2)
      return toast.error("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email))
      return toast.error("Enter a valid email address.");
    if (password.length < 6)
      return toast.error("Your password must be at least 6 characters.");
    if (
      mode === "register" &&
      (!/[A-Z]/.test(password) || !/[a-z]/.test(password))
    )
      return toast.error(
        "Include an uppercase and a lowercase letter in your password.",
      );
    setLoading(true);
    try {
      if (mode === "login") {
        const result = await authClient.signIn.email({ email, password });
        if (result.error)
          throw new Error(result.error.message ?? "Could not sign in.");
      } else {
        const result = await authClient.$fetch("/sign-up/email", {
          method: "POST",
          body: {
            name: name.trim(),
            email,
            password,
            image: image || undefined,
            registrationIntent: selling ? "sell" : "buy",
            businessName,
            businessDescription,
          },
        });
        if (result.error)
          throw new Error(
            result.error.message ?? "Could not create your account.",
          );
      }
      const profile = await protectedApi.me();
      const role = profile.data.role;
      toast.success(
        mode === "login" ? "Welcome back." : "Your account is ready.",
      );
      router.push(
        role === "admin"
          ? "/dashboard/admin"
          : role === "seller" && profile.data.sellerStatus === "approved"
            ? "/dashboard/seller"
            : "/dashboard/user",
      );
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }
  async function continueWithGoogle() {
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard/user",
      });
      if (result.error) throw new Error(result.error.message ?? "Google sign-in could not start.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Google sign-in is unavailable.");
    }
  }
  return (
    <div className="auth-card">
      <div className="auth-icon">
        <Leaf size={19} />
      </div>
      <span className="eyebrow">
        {mode === "login"
          ? "Welcome back"
          : selling
            ? "Start your shop"
            : "A better way to find"}
      </span>
      <h1>
        {mode === "login"
          ? "Come on in."
          : selling
            ? "Let’s grow something good."
            : "Find your people."}
      </h1>
      <p>
        {mode === "login"
          ? "Your next good find is waiting."
          : selling
            ? "Create your account first, then send your seller application for review."
            : "Join a community that gives good things another life."}
      </p>
      <form onSubmit={submit} className="auth-fields">
        {mode === "register" && (
          <>
            <div className="role-choice">
              <button
                className={!selling ? "selected" : ""}
                type="button"
                onClick={() => setSelling(false)}
              >
                I want to Buy
              </button>
              <button
                className={selling ? "selected" : ""}
                type="button"
                onClick={() => setSelling(true)}
              >
                I want to Sell
              </button>
            </div>
            <label>
              <input
                type="url"
                aria-label="Profile image URL"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="Profile image URL (optional)"
              />
            </label>
            {selling && (
              <>
                <label>
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    aria-label="Shop name"
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    placeholder="Shop name"
                  />
                </label>
                <label>
                  <input
                    required
                    minLength={20}
                    maxLength={1000}
                    aria-label="Shop description"
                    value={businessDescription}
                    onChange={(event) =>
                      setBusinessDescription(event.target.value)
                    }
                    placeholder="Describe your shop (20+ characters)"
                  />
                </label>
              </>
            )}
          </>
        )}
        {mode === "register" && (
          <label>
            <UserRound size={16} />
            <input
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
          </label>
        )}
        <label>
          <Mail size={16} />
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email address"
          />
        </label>
        <label>
          <LockKeyhole size={16} />
          <input
            type={showPassword ? "text" : "password"}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password (6+ characters)"
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </label>
        <button className="button button-coral auth-submit" disabled={loading}>
          {loading
            ? "One moment…"
            : mode === "login"
              ? "Log in"
              : "Create account"}
          <ArrowRight size={16} />
        </button>
      </form>
      {googleEnabled && (
        <button className="button button-ghost google-auth-button" type="button" onClick={() => void continueWithGoogle()}>
          Continue with Google
        </button>
      )}
      <div className="auth-switch">
        {mode === "login" ? (
          <>
            New to Bechedaw?{" "}
            <Link href={`/register${selling ? "?intent=sell" : ""}`}>
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already part of the community?{" "}
            <Link href={`/login${selling ? "?intent=sell" : ""}`}>Log in</Link>
          </>
        )}
      </div>
      <small className="auth-note">
        By continuing, you agree to our{" "}
        <Link href="/terms">Terms and privacy policy</Link>.
      </small>
    </div>
  );
}
