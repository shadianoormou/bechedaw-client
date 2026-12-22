"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const links = [
  ["Home", "/"],
  ["Browse listings", "/listings"],
  ["Categories", "/categories"],
  ["About us", "/about"],
  ["Contact", "/contact"],
];

export function SiteHeader() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const user = session?.user
    ? (session.user as typeof session.user & {
        role?: string;
        sellerStatus?: string;
      })
    : undefined;
  const dashboard =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller" && user.sellerStatus === "approved"
        ? "/dashboard/seller"
        : "/dashboard/user";
  function search(event: React.FormEvent) {
    event.preventDefault();
    router.push(`/listings?q=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link href="/" className="brand" aria-label="Bechedaw home">
          <span className="brand-mark">b.</span>
          <span>
            bechedaw<span className="brand-dot">.</span>
          </span>
        </Link>
        <nav className="desktop-nav">
          {links.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <form className="nav-search" onSubmit={search}>
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find something good"
            aria-label="Search listings"
          />
          <button type="submit" aria-label="Search">
            <ArrowRight size={16} />
          </button>
        </form>
        <div className="nav-actions">
          {user ? (
            <>
              <details className="account-menu">
                <summary className="nav-account">
                  {user.image && (
                    <Image
                      unoptimized
                      width={26}
                      height={26}
                      className="nav-avatar"
                      src={user.image}
                      alt=""
                    />
                  )}
                  {user.name?.split(" ")[0] ?? "My space"}
                  <span className="account-dot" />
                </summary>
                <div>
                  <Link href={dashboard}>Dashboard</Link>
                  {user.role === "seller" &&
                    user.sellerStatus === "approved" && (
                      <Link href={`${dashboard}/listings`}>My listings</Link>
                    )}
                  <Link
                    href={`${dashboard}/${user.role === "seller" ? "purchases" : "orders"}`}
                  >
                    My orders
                  </Link>
                  <Link href={`${dashboard}/profile`}>Profile settings</Link>
                  <button
                    onClick={async () => {
                      await authClient.signOut();
                      router.push("/");
                      router.refresh();
                    }}
                  >
                    Sign out
                  </button>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link className="nav-login" href="/login">
                Log in
              </Link>
              <Link className="button nav-join" href="/register">
                Join Bechedaw <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>
        <button
          className="mobile-menu-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="mobile-menu container">
          <form className="mobile-search" onSubmit={search}>
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search finds"
            />
            <button>
              <ArrowRight size={16} />
            </button>
          </form>
          {links.map(([label, href]) => (
            <Link onClick={() => setOpen(false)} key={href} href={href}>
              {label}
            </Link>
          ))}
          {user ? (
            <Link onClick={() => setOpen(false)} href={dashboard}>
              Your dashboard
            </Link>
          ) : (
            <div className="mobile-ctas">
              <Link href="/login">Log in</Link>
              <Link className="button" href="/register">
                Create an account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
