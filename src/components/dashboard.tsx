"use client";

import {
  ProfilePanel,
  ListingEditor,
  OrderDetailPanel,
  NotificationPanel,
  AnalyticsCharts,
  PersonDetail,
  CategoryEdit,
  SellerAccountsPanel,
  MessagesPanel,
} from "@/components/dashboard-tools";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Boxes,
  ChartNoAxesCombined,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  Shield,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { protectedApi } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { money } from "@/lib/format";
import type { AppUser, Category } from "@/lib/types";

const config = {
  user: {
    name: "My Bechedaw",
    icon: ShoppingBag,
    nav: [
      ["overview", "Overview", LayoutDashboard],
      ["orders", "My orders", Package],
      ["wishlist", "Saved finds", Heart],
      ["reviews", "My reviews", Activity],
      ["become-seller", "Become a seller", Store],
      ["payments", "Payment history", CircleDollarSign],
      ["profile", "Profile", Users],
      ["notifications", "Notifications", Activity],
      ["messages", "Messages", MessageCircle],
    ],
  },
  seller: {
    name: "Seller studio",
    icon: Store,
    nav: [
      ["overview", "Overview", LayoutDashboard],
      ["listings", "My listings", Package],
      ["new-listing", "Add a listing", Plus],
      ["orders", "My sales", ClipboardList],
      ["purchases", "My purchases", ShoppingBag],
      ["payments", "Payment history", CircleDollarSign],
      ["profile", "Profile", Users],
      ["notifications", "Notifications", Activity],
      ["messages", "Messages", MessageCircle],
    ],
  },
  admin: {
    name: "Admin studio",
    icon: Shield,
    nav: [
      ["overview", "Overview", ChartNoAxesCombined],
      ["users", "People", Users],
      ["sellers", "Seller applications", BadgeCheck],
      ["listings", "Listings", Package],
      ["categories", "Categories", Boxes],
      ["orders", "Orders", ClipboardList],
      ["transactions", "Transactions", CircleDollarSign],
      ["reviews", "Reviews", Activity],
    ],
  },
} as const;

type Role = keyof typeof config;

export function Dashboard({
  role: requestedRole,
  section,
  segments = [],
}: {
  role: string;
  section: string;
  segments?: string[];
}) {
  const router = useRouter();
  const session = authClient.useSession();
  const [user, setUser] = useState<AppUser | null>(null);
  const [overview, setOverview] = useState<Record<string, unknown>>({});
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [busy, setBusy] = useState(true);
  const [search, setSearch] = useState("");
  const [reload, setReload] = useState(0);
  const role = requestedRole in config ? (requestedRole as Role) : "user";
  const details = config[role];
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [from, setFrom] = useState("");
  const nested =
    (section === "orders" && !!segments[1]) ||
    (section === "listings" && segments.length > 1) ||
    (section === "users" && !!segments[1]);
  const load = useCallback(async () => {
    try {
      const [profile, stats] = await Promise.all([
        protectedApi.me(),
        protectedApi.overview(),
      ]);
      const effectiveRole =
        profile.data.role === "seller" &&
        profile.data.sellerStatus !== "approved"
          ? "user"
          : profile.data.role;
      if (effectiveRole !== role) {
        router.replace(
          effectiveRole === "admin"
            ? "/dashboard/admin"
            : effectiveRole === "seller"
              ? "/dashboard/seller"
              : "/dashboard/user",
        );
        return;
      }

      let path = "";
      if (section === "payments" && role !== "admin")
        path = "/api/account/payments";
      else if (role === "user" && section === "orders") path = "/api/orders";
      else if (role === "user" && section === "wishlist")
        path = "/api/account/wishlist";
      else if (role === "seller" && ["orders", "sales"].includes(section))
        path = "/api/orders?view=sales";
      else if (role === "seller" && section === "purchases")
        path = "/api/orders?view=purchases";
      else if (section === "reviews" && role !== "admin")
        path = "/api/account/reviews";
      else if (role === "seller" && section === "listings")
        path = "/api/listings/mine";
      else if (
        role === "admin" &&
        [
          "users",
          "sellers",
          "listings",
          "categories",
          "orders",
          "transactions",
          "reviews",
        ].includes(section)
      )
        path = `/api/admin/${section === "sellers" ? "seller-applications?status=all" : section}`;
      if (path && role === "admin") {
        const params = new URLSearchParams({
          q: search,
          status: statusFilter,
          paymentStatus: paymentFilter,
          sort,
          from,
        });
        path += `${path.includes("?") ? "&" : "?"}${params}`;
      }
      if (path) {
        const result = await protectedApi.get<{
          data: Record<string, unknown>[];
        }>(path);
        return {
          user: profile.data,
          overview: stats.data,
          rows: Array.isArray(result.data) ? result.data : [],
        };
      }
      return { user: profile.data, overview: stats.data, rows: [] };
    } catch (error) {
      throw error;
    }
  }, [role, section, router, search, statusFilter, paymentFilter, sort, from]);
  useEffect(() => {
    let active = true;
    void load()
      .then((result) => {
        if (active && result) {
          setUser(result.user);
          setOverview(result.overview);
          setRows(result.rows);
        }
      })
      .catch((error) => {
        if (active) {
          if (error.status === 401) router.replace("/login");
          else toast.error(error.message ?? "Dashboard could not load.");
        }
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [load, reload, router]);

  if (!session.data && !session.isPending)
    return (
      <div className="container empty-state page-shell">
        <span>Your space is waiting</span>
        <h1>Sign in to continue.</h1>
        <Link className="button" href="/login">
          Log in <ArrowRight size={15} />
        </Link>
      </div>
    );
  const active = details.nav.find((item) => item[0] === section);
  const title = active?.[1] ?? "Overview";
  const filteredRows = rows.filter(
    (item) =>
      !search ||
      JSON.stringify(item).toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark">b.</span>
          <span>
            bechedaw<span className="brand-dot">.</span>
          </span>
        </Link>
        <div className="dashboard-space">
          <span className="dashboard-space-icon">
            <details.icon size={17} />
          </span>
          <div>
            <strong>{details.name}</strong>
            <small>
              {user?.businessName ?? user?.name ?? "Community member"}
            </small>
          </div>
        </div>
        <nav>
          {details.nav.map(([key, label, Icon]) => (
            <Link
              className={section === key ? "active" : ""}
              key={key}
              href={`/dashboard/${role}${key === "overview" ? "" : `/${key}`}`}
            >
              <Icon size={16} />
              {label}
              {section === key && <ChevronRight size={14} />}
            </Link>
          ))}
        </nav>
        <Link className="dashboard-help" href="/contact">
          <LifeBuoy size={15} /> Need a hand?
        </Link>
        <button
          className="dashboard-logout"
          onClick={async () => {
            await authClient.signOut();
            router.replace("/");
          }}
        >
          <LogOut size={15} /> Sign out
        </button>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="eyebrow">{details.name}</span>
            <h1>{title}</h1>
          </div>
          <div className="dashboard-greeting">
            <span>{user?.name?.[0] ?? "B"}</span>
            <div>
              <strong>{user?.name ?? "Welcome"}</strong>
              <small>
                {role === "admin"
                  ? "Marketplace administrator"
                  : role === "seller"
                    ? "Approved seller"
                    : "Community buyer"}
              </small>
            </div>
          </div>
        </header>
        {section === "messages" ? (
          <MessagesPanel />
        ) : section === "profile" ? (
          <ProfilePanel key={user?.id ?? "loading"} user={user} />
        ) : section === "notifications" ? (
          <NotificationPanel />
        ) : nested && section === "orders" ? (
          <OrderDetailPanel id={segments[1]} role={role} />
        ) : nested && section === "users" ? (
          <PersonDetail id={segments[1]} />
        ) : nested && section === "listings" && segments[1] === "create" ? (
          <ListingForm
            refresh={() => {
              router.push("/dashboard/seller/listings");
              setReload((x) => x + 1);
            }}
          />
        ) : nested && section === "listings" ? (
          <ListingEditor id={segments[1]} role={role} />
        ) : role === "user" && section === "become-seller" ? (
          <SellerPanel user={user} refresh={() => setReload((x) => x + 1)} />
        ) : role === "seller" && section === "new-listing" ? (
          <ListingForm
            refresh={() => {
              router.push("/dashboard/seller/listings");
              setReload((x) => x + 1);
            }}
          />
        ) : (
          <>
            {section === "overview" ? (
              <>
                <Overview role={role} data={overview} busy={busy} />
                <AnalyticsCharts />
              </>
            ) : null}
            {section !== "overview" &&
            section !== "become-seller" &&
            section !== "new-listing" ? (
              <section className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">{rows.length} items</span>
                    <h2>{title}</h2>
                  </div>
                  {[
                    "users",
                    "listings",
                    "categories",
                    "reviews",
                    "orders",
                    "transactions",
                  ].includes(section) && (
                    <input
                      className="dashboard-search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search this view"
                    />
                  )}
                </div>
                {role === "admin" && (
                  <div className="dashboard-filters">
                    <label>
                      Status
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <option value="">All statuses</option>
                        {[
                          "pending",
                          "approved",
                          "rejected",
                          "active",
                          "sold",
                          "confirmed",
                          "shipped",
                          "delivered",
                          "cancelled",
                          "refunded",
                        ].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    {section === "orders" && (
                      <>
                        <label>
                          Payment
                          <select
                            value={paymentFilter}
                            onChange={(e) => setPaymentFilter(e.target.value)}
                          >
                            <option value="">All payments</option>
                            {["unpaid", "paid", "failed", "refunded"].map(
                              (x) => (
                                <option key={x}>{x}</option>
                              ),
                            )}
                          </select>
                        </label>
                        <label>
                          From
                          <input
                            type="date"
                            value={from}
                            onChange={(e) => setFrom(e.target.value)}
                          />
                        </label>
                      </>
                    )}
                    {section === "listings" && (
                      <label>
                        Sort
                        <select
                          value={sort}
                          onChange={(e) => setSort(e.target.value)}
                        >
                          <option value="newest">Newest</option>
                          <option value="price-asc">Price low to high</option>
                          <option value="price-desc">Price high to low</option>
                        </select>
                      </label>
                    )}
                  </div>
                )}
                {role === "admin" && section === "sellers" && (
                  <SellerAccountsPanel />
                )}
                {role === "admin" && section === "categories" && (
                  <CategoryAdminForm refresh={() => setReload((x) => x + 1)} />
                )}
                {busy ? (
                  <p className="dashboard-muted">Loading your marketplace…</p>
                ) : filteredRows.length ? (
                  <DashboardRows
                    role={role}
                    section={section}
                    rows={filteredRows}
                    refresh={() => setReload((x) => x + 1)}
                  />
                ) : (
                  <div className="dashboard-empty">
                    <span>All clear</span>
                    <h3>No {title.toLowerCase()} to show yet.</h3>
                    <p>New marketplace activity will appear here.</p>
                    {role === "seller" && section === "listings" && (
                      <Link
                        className="button"
                        href="/dashboard/seller/new-listing"
                      >
                        Add your first listing <Plus size={15} />
                      </Link>
                    )}
                  </div>
                )}
              </section>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}

function Overview({
  role,
  data,
  busy,
}: {
  role: Role;
  data: Record<string, unknown>;
  busy: boolean;
}) {
  const items =
    role === "admin"
      ? ([
          ["People", data.users, Users],
          ["Sellers", data.sellers, Store],
          ["Listings", data.listings, Package],
          ["Orders", data.orders, ClipboardList],
          ["Paid volume", money(Number(data.revenue ?? 0)), CircleDollarSign],
          ["Seller applications", data.pendingApplications, BadgeCheck],
        ] as const)
      : role === "seller"
        ? ([
            ["Listings", Number(data.listings ?? 0), Package],
            ["Orders", data.orders, ClipboardList],
            ["Paid sales", money(Number(data.revenue ?? 0)), CircleDollarSign],
            ["Awaiting shipment", data.pendingShipments, Activity],
          ] as const)
        : ([
            ["Orders", data.orders, ClipboardList],
            [
              "Spent through Bechedaw",
              money(Number(data.spent ?? 0)),
              CircleDollarSign,
            ],
            ["Saved finds", data.wishlistCount, Heart],
          ] as const);
  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">A little space for the good stuff</span>
          <h2>
            {role === "admin"
              ? "The community, at a glance."
              : role === "seller"
                ? "Your shop is finding its rhythm."
                : "Good finds start here."}
          </h2>
          <p>
            {role === "admin"
              ? "Keep the marketplace thoughtful, safe, and moving."
              : role === "seller"
                ? "Share a few lovely finds with your community today."
                : "Explore local finds, keep track of orders, and save what you love."}
          </p>
        </div>
        <span className="welcome-art">✳</span>
      </section>
      <div className={`stat-grid ${role === "user" ? "three" : ""}`}>
        {items.map(([label, value, Icon]) => (
          <div className="stat-card" key={label}>
            <span>
              <Icon size={16} />
            </span>
            <small>{label}</small>
            <strong>{busy ? "—" : (value as string | number)}</strong>
          </div>
        ))}
      </div>
      {role === "user" && data.sellerStatus !== "approved" && (
        <Link className="seller-prompt" href="/dashboard/user/become-seller">
          <span>
            <Store size={17} />
          </span>
          <div>
            <strong>Have thoughtful things to share?</strong>
            <small>Apply to open your Bechedaw shop.</small>
          </div>
          <ArrowRight size={17} />
        </Link>
      )}
      <section className="dashboard-panel recent-activity">
        <h3>Recent activity</h3>
        {((data.recentOrders ?? []) as Record<string, unknown>[]).map(
          (order) => (
            <p key={String(order._id)}>
              <Link href={`/dashboard/${role}/orders/${order._id}`}>
                Order #{String(order._id).slice(-8)}
              </Link>
              <b>{money(Number(order.amount))}</b>
              <span className="status-pill">{String(order.status)}</span>
            </p>
          ),
        )}
        {((data.recentReviews ?? []) as Record<string, unknown>[]).map(
          (review) => (
            <p key={String(review._id)}>
              {String(review.comment)}
              <b>{String(review.rating)} / 5</b>
            </p>
          ),
        )}
        {!(data.recentOrders as unknown[] | undefined)?.length && (
          <p>Your latest orders and reviews will appear here.</p>
        )}
      </section>
      <div className="dashboard-tip">
        <span>
          <SparkleMark />
        </span>
        <div>
          <strong>A good marketplace is built together.</strong>
          <p>
            Choose honest descriptions, clear photos, and kind communication at
            every step.
          </p>
        </div>
      </div>
    </>
  );
}
function SparkleMark() {
  return <span className="sparkle-mark">✳</span>;
}

function DashboardRows({
  role,
  section,
  rows,
  refresh,
}: {
  role: Role;
  section: string;
  rows: Record<string, unknown>[];
  refresh: () => void;
}) {
  const [busyId, setBusyId] = useState("");
  async function action(
    path: string,
    method: "PATCH" | "DELETE" | "POST_REFUND",
    body?: unknown,
  ) {
    if (
      (method === "DELETE" || method === "POST_REFUND") &&
      !window.confirm(
        method === "POST_REFUND"
          ? "Request a refund through the payment gateway?"
          : "Remove this marketplace record?",
      )
    )
      return;
    setBusyId(path);
    try {
      if (method === "DELETE") await protectedApi.delete(path);
      else if (method === "POST_REFUND") await protectedApi.post(path, {});
      else await protectedApi.patch(path, body);
      toast.success(
        method === "POST_REFUND"
          ? "Refund submitted."
          : "Marketplace record updated.",
      );
      refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed.");
    } finally {
      setBusyId("");
    }
  }
  const heading =
    section === "users"
      ? "Person"
      : section === "categories"
        ? "Category"
        : section === "reviews"
          ? "Review"
          : section === "orders"
            ? "Order"
            : section === "transactions"
              ? "Transaction"
              : section === "sellers"
                ? "Applicant"
                : "Listing";
  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>{heading}</th>
            <th>Details</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const id = String(row.id ?? row._id ?? row.orderId ?? index);
            const applicant = row.applicant as
              Record<string, unknown> | undefined;
            const title = String(
              row.title ??
                row.name ??
                row.businessName ??
                applicant?.name ??
                row.email ??
                row.transactionId ??
                row.comment ??
                `Record ${index + 1}`,
            );
            const state = String(
              row.status ??
                row.sellerStatus ??
                (row.isBanned ? "suspended" : "active"),
            );
            return (
              <tr key={id}>
                <td>
                  <strong>
                    {section === "orders" || section === "purchases" ? (
                      <Link href={`/dashboard/${role}/orders/${id}`}>
                        {String(
                          (row.listing as { title?: string } | undefined)
                            ?.title ?? `Order #${id.slice(-8)}`,
                        )}
                      </Link>
                    ) : section === "wishlist" ? (
                      <Link href={`/listings/${id}`}>{title}</Link>
                    ) : section === "users" ? (
                      <Link href={`/dashboard/admin/users/${id}`}>{title}</Link>
                    ) : (
                      title
                    )}
                  </strong>
                  <small>
                    {String(
                      row.paymentStatus
                        ? `#${id.slice(-8)} · Payment ${row.paymentStatus}`
                        : (row.email ??
                            applicant?.email ??
                            row.location ??
                            row.type ??
                            row.transactionId ??
                            "Marketplace record"),
                    )}
                  </small>
                </td>
                <td>
                  {["orders", "transactions", "purchases", "payments"].includes(
                    section,
                  )
                    ? money(Number(row.amount ?? 0))
                    : ["listings", "wishlist"].includes(section)
                      ? money(Number(row.price ?? 0))
                      : section === "reviews"
                        ? `${row.rating ?? 0} / 5 stars`
                        : String(
                            row.categoryName ?? row.createdAt ?? "—",
                          ).slice(0, 36)}
                </td>
                <td>
                  <span className={`status-pill status-${state}`}>{state}</span>
                </td>
                <td>
                  <div className="row-actions">
                    {section === "wishlist" && (
                      <button
                        onClick={() =>
                          void action(`/api/account/wishlist/${id}`, "DELETE")
                        }
                      >
                        Remove saved find
                      </button>
                    )}
                    {role === "admin" && section === "sellers" && (
                      <>
                        <button
                          disabled={!!busyId}
                          onClick={() =>
                            void action(
                              `/api/admin/seller-applications/${id}`,
                              "PATCH",
                              { decision: "approved" },
                            )
                          }
                        >
                          Approve
                        </button>
                        <button
                          className="danger-link"
                          disabled={!!busyId}
                          onClick={() =>
                            void action(
                              `/api/admin/seller-applications/${id}`,
                              "PATCH",
                              { decision: "rejected" },
                            )
                          }
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {role === "admin" && section === "listings" && (
                      <>
                        <button
                          disabled={!!busyId}
                          onClick={() =>
                            void action(`/api/admin/listings/${id}`, "PATCH", {
                              status: "approved",
                            })
                          }
                        >
                          Approve
                        </button>
                        <button
                          disabled={!!busyId}
                          onClick={() =>
                            void action(`/api/admin/listings/${id}`, "PATCH", {
                              status: "rejected",
                            })
                          }
                        >
                          Reject
                        </button>
                        <button
                          className="danger-link"
                          onClick={() =>
                            void action(`/api/admin/listings/${id}`, "DELETE")
                          }
                        >
                          Remove
                        </button>
                        <button
                          disabled={!!busyId}
                          onClick={() =>
                            void action(`/api/admin/listings/${id}`, "PATCH", {
                              isFeatured: !row.isFeatured,
                            })
                          }
                        >
                          {row.isFeatured ? "Unfeature" : "Feature"}
                        </button>
                      </>
                    )}
                    {role === "admin" &&
                      section === "users" &&
                      row.role === "user" && (
                        <button
                          onClick={async () => {
                            const businessName = window.prompt(
                              "Shop name for this seller",
                            );
                            if (businessName)
                              await action(
                                `/api/admin/users/${id}/promote`,
                                "PATCH",
                                { businessName },
                              );
                          }}
                        >
                          Promote to seller
                        </button>
                      )}
                    {role === "admin" && section === "users" && (
                      <button
                        className="danger-link"
                        disabled={!!busyId}
                        onClick={() =>
                          void action(`/api/admin/users/${id}/ban`, "PATCH", {
                            isBanned: !row.isBanned,
                          })
                        }
                      >
                        {row.isBanned ? "Restore" : "Suspend"}
                      </button>
                    )}
                    {role === "admin" && section === "reviews" && (
                      <button
                        className="danger-link"
                        disabled={!!busyId}
                        onClick={() =>
                          void action(`/api/admin/reviews/${id}`, "DELETE")
                        }
                      >
                        Remove
                      </button>
                    )}
                    {role === "admin" && section === "categories" && (
                      <CategoryEdit row={row} refresh={refresh} />
                    )}
                    {role === "admin" && section === "categories" && (
                      <button
                        className="danger-link"
                        disabled={!!busyId}
                        onClick={() =>
                          void action(`/api/admin/categories/${id}`, "DELETE")
                        }
                      >
                        Delete
                      </button>
                    )}
                    {role === "admin" &&
                      section === "orders" &&
                      row.paymentStatus === "paid" && (
                        <button
                          className="danger-link"
                          disabled={!!busyId}
                          onClick={() =>
                            void action(
                              `/api/admin/orders/${id}/refund`,
                              "POST_REFUND",
                            )
                          }
                        >
                          Refund
                        </button>
                      )}
                    {section === "orders" &&
                      role === "seller" &&
                      row.status === "confirmed" && (
                        <button
                          disabled={!!busyId}
                          onClick={() =>
                            void action(`/api/orders/${id}/status`, "PATCH", {
                              status: "shipped",
                            })
                          }
                        >
                          Mark shipped
                        </button>
                      )}
                    {section === "orders" &&
                      role === "user" &&
                      row.status === "shipped" && (
                        <button
                          disabled={!!busyId}
                          onClick={() =>
                            void action(`/api/orders/${id}/status`, "PATCH", {
                              status: "delivered",
                            })
                          }
                        >
                          Confirm delivery
                        </button>
                      )}
                    {role === "seller" && section === "listings" && (
                      <>
                        <Link href={`/dashboard/seller/listings/${id}/edit`}>
                          Edit
                        </Link>
                        <span className="row-note">{state}</span>
                        <button
                          className="danger-link"
                          disabled={!!busyId}
                          onClick={() =>
                            void action(`/api/listings/${id}`, "DELETE")
                          }
                        >
                          Remove
                        </button>
                      </>
                    )}
                    {(section === "orders" || section === "purchases") &&
                      (role === "user" || section === "purchases") &&
                      row.status === "delivered" && (
                        <ReviewComposer orderId={id} />
                      )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ReviewComposer({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await protectedApi.post(`/api/orders/${orderId}/review`, {
        rating: Number(rating),
        comment,
      });
      toast.success("Thanks for sharing your experience.");
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Review could not be sent.",
      );
    } finally {
      setBusy(false);
    }
  }
  return open ? (
    <form className="review-composer" onSubmit={submit}>
      <select
        value={rating}
        onChange={(event) => setRating(event.target.value)}
        aria-label="Rating"
      >
        <option value="5">5 stars</option>
        <option value="4">4 stars</option>
        <option value="3">3 stars</option>
        <option value="2">2 stars</option>
        <option value="1">1 star</option>
      </select>
      <input
        required
        minLength={10}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Share a short review"
      />
      <button disabled={busy}>{busy ? "Sending" : "Send"}</button>
      <button type="button" onClick={() => setOpen(false)}>
        Cancel
      </button>
    </form>
  ) : (
    <button onClick={() => setOpen(true)}>Review</button>
  );
}

function CategoryAdminForm({ refresh }: { refresh: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await protectedApi.post("/api/admin/categories", {
        name,
        description,
        image,
      });
      setName("");
      setDescription("");
      setImage("");
      toast.success("Category added.");
      refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Category could not be added.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="category-admin-form" onSubmit={submit}>
      <input
        required
        minLength={2}
        maxLength={60}
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Category name"
      />
      <input
        required
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Short description"
      />
      <input
        required
        type="url"
        value={image}
        onChange={(event) => setImage(event.target.value)}
        placeholder="Category image URL"
      />
      <button className="button" disabled={busy}>
        {busy ? "Adding…" : "Add category"}
        <Plus size={14} />
      </button>
    </form>
  );
}

function SellerPanel({
  user,
  refresh,
}: {
  user: AppUser | null;
  refresh: () => void;
}) {
  const [application, setApplication] = useState<{
    businessName?: string;
    businessDescription?: string;
    status?: string;
  } | null>(null);
  useEffect(() => {
    void protectedApi
      .get<{ data: typeof application }>("/api/account/seller-application")
      .then((result) => setApplication(result.data))
      .catch(() => undefined);
  }, []);
  if (user?.sellerStatus === "pending" || application?.status === "pending")
    return (
      <div className="application-state">
        <BadgeCheck size={28} />
        <span className="eyebrow">Application received</span>
        <h2>We’re reviewing your shop.</h2>
        <p>
          You’ll see an update here as soon as the Bechedaw team has reviewed
          your application.
        </p>
        <span className="status-pill status-pending">Pending review</span>
      </div>
    );
  return (
    <div className="seller-panel-wrap">
      <SellerForm refresh={refresh} />
    </div>
  );
}
function SellerForm({ refresh }: { refresh: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await protectedApi.post("/api/account/seller-application", {
        businessName: name,
        businessDescription: description,
        documentUrl,
      });
      toast.success("Application sent for review.");
      refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="seller-application" onSubmit={submit}>
      <span className="auth-icon">
        <Store size={19} />
      </span>
      <span className="eyebrow">A shop with a story</span>
      <h2>Tell us about your shop.</h2>
      <p>
        Applications are reviewed by the Bechedaw team before sellers can
        publish listings.
      </p>
      <label>
        Shop name
        <input
          required
          minLength={2}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="The Good Find Studio"
        />
      </label>
      <label>
        What do you sell?
        <textarea
          required
          minLength={20}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Share what you plan to bring to the community…"
        />
      </label>
      <label>
        Verification document (image or PDF, maximum 500 KB)
        <input
          required
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            if (file.size > 500000) {
              toast.error("Choose a document smaller than 500 KB.");
              event.target.value = "";
              return;
            }
            const reader = new FileReader();
            reader.onload = () => setDocumentUrl(String(reader.result));
            reader.readAsDataURL(file);
          }}
        />
      </label>
      <button className="button button-coral" disabled={busy}>
        {busy ? "Submitting…" : "Send for review"}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

function ListingForm({ refresh }: { refresh: () => void }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("used");
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/categories`,
    )
      .then((response) => response.json())
      .then((value) => setCategories(value.data ?? []))
      .catch(() => undefined);
  }, []);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await protectedApi.post("/api/listings", {
        title,
        description,
        images: images.split(/\s*,\s*/).filter(Boolean),
        price: Number(price),
        categoryId,
        condition,
        location,
      });
      toast.success("Listing sent to the review queue.");
      refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not publish listing.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="seller-application listing-form" onSubmit={submit}>
      <span className="eyebrow">A new find for the community</span>
      <h2>Give your listing its best introduction.</h2>
      <p>
        Use a clear title, honest details, and photo URLs. The team reviews
        every listing.
      </p>
      <label>
        Listing title
        <input
          required
          minLength={5}
          maxLength={100}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="A lovely description of the item"
        />
      </label>
      <label>
        Description
        <textarea
          required
          minLength={20}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Condition, details, and what makes it special…"
        />
      </label>
      <div className="form-two-col">
        <label>
          Price in BDT
          <input
            required
            type="number"
            min="1"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </label>
        <label>
          Category
          <select
            required
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">Choose a category</option>
            {categories.map((item) => (
              <option key={item.id ?? item._id} value={item.id ?? item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-two-col">
        <label>
          Condition
          <select
            value={condition}
            onChange={(event) => setCondition(event.target.value)}
          >
            <option value="new">New</option>
            <option value="like-new">Like new</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </label>
        <label>
          Location
          <input
            required
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Dhanmondi, Dhaka"
          />
        </label>
      </div>
      <label>
        Image URLs, separated by commas
        <input
          required
          type="text"
          value={images}
          onChange={(event) => setImages(event.target.value)}
          placeholder="https://…"
        />
      </label>
      <button className="button button-coral" disabled={busy}>
        {busy ? "Sending for review…" : "Submit listing"}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
