"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { protectedApi, publicApi } from "@/lib/api";
import { money } from "@/lib/format";
import type { AppUser, Category, Listing } from "@/lib/types";

type Row = Record<string, unknown>;
export function ProfilePanel({ user }: { user: AppUser | null }) {
  const [form, setForm] = useState({
    name: user?.name ?? "",
    image: user?.image ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    businessName: user?.businessName ?? "",
    businessDescription: user?.businessDescription ?? "",
  });
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="seller-application"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const body: Row = { ...form };
          if (!form.businessName) delete body.businessName;
          await protectedApi.patch("/api/account/me", body);
          toast.success("Profile updated.");
        } catch (e) {
          toast.error((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <span className="eyebrow">Your community profile</span>
      <h2>Make yourself at home.</h2>
      {Object.entries(form)
        .filter(
          ([key]) => user?.role === "seller" || !key.startsWith("business"),
        )
        .map(([key, value]) => (
          <label key={key}>
            {key.replace(/([A-Z])/g, " $1")}
            <input
              aria-label={key}
              required={key === "name"}
              minLength={key === "name" ? 2 : undefined}
              type={key === "image" ? "url" : "text"}
              value={value}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
      <button className="button" disabled={busy}>
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
export function ListingEditor({ id, role }: { id: string; role: string }) {
  const [form, setForm] = useState<Listing | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [imageText, setImageText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void Promise.all([
      protectedApi.get<{ data: Listing }>(`/api/listings/mine/${id}`),
      publicApi.categories(),
    ])
      .then(([listing, cats]) => {
        setForm(listing.data);
        setImageText(listing.data.images.join(", "));
        setCategories(cats.data);
      })
      .catch((e) => setError(e.message));
  }, [id]);
  if (error)
    return (
      <div role="alert" className="empty-state">
        {error}
      </div>
    );
  if (!form) return <p>Loading listing…</p>;
  return (
    <form
      className="seller-application"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const { title, description, categoryId, condition, location, price } =
            form;
          await protectedApi.patch(`/api/listings/${id}`, {
            title,
            description,
            categoryId,
            condition,
            location,
            price: Number(price),
            images: imageText
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
          });
          toast.success("Changes sent for review.");
        } catch (e) {
          toast.error((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <Link className="back-link" href={`/dashboard/${role}/listings`}>
        ← Your listings
      </Link>
      <h2>Edit your find.</h2>
      {(["title", "description", "location", "price"] as const).map((key) => (
        <label key={key}>
          {key}
          <input
            required
            type={key === "price" ? "number" : "text"}
            min={key === "price" ? 1 : undefined}
            minLength={key === "description" ? 20 : key === "title" ? 5 : 2}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </label>
      ))}
      <label>
        Category
        <select
          value={form.categoryId}
          onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
        >
          {categories.map((c) => (
            <option key={c._id ?? c.id} value={c._id ?? c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Condition
        <select
          value={form.condition}
          onChange={(e) =>
            setForm({
              ...form,
              condition: e.target.value as Listing["condition"],
            })
          }
        >
          {["new", "like-new", "used", "refurbished"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Image URLs
        <input
          required
          value={imageText}
          onChange={(e) => setImageText(e.target.value)}
        />
      </label>
      <button className="button" disabled={busy}>
        {busy ? "Saving…" : "Submit changes"}
      </button>
    </form>
  );
}
export function OrderDetailPanel({ id, role }: { id: string; role: string }) {
  const [order, setOrder] = useState<Row | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    void protectedApi
      .get<{ data: Row }>(`/api/orders/${id}`)
      .then((r) => setOrder(r.data))
      .catch((e) => setError(e.message));
  }, [id, version]);
  if (error) return <p role="alert">{error}</p>;
  if (!order) return <p>Loading order…</p>;
  const currentOrder = order;
  const listing = currentOrder.listing as Listing | undefined;
  const payment = currentOrder.payment as Row | undefined;
  const steps = ["pending", "confirmed", "shipped", "delivered"];
  function printReceipt() {
    const receiptWindow = window.open(
      "",
      "bechedaw-receipt",
      "width=760,height=820",
    );
    if (!receiptWindow) {
      window.print();
      return;
    }
    const escapeHtml = (value: unknown) =>
      String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
    receiptWindow.document.write(`<!doctype html>
      <html><head><title>Bechedaw receipt ${escapeHtml(id.slice(-8))}</title>
      <style>
        body{margin:0;padding:48px;background:#f6f1e8;color:#201b18;font:15px/1.6 Arial,sans-serif}
        main{max-width:620px;margin:auto;padding:40px;background:#fffcf7;border:1px solid #e7dccb;border-radius:20px}
        h1{margin:0 0 6px;font-size:30px} h2{margin:28px 0 8px;font-size:18px}
        .muted{color:#756c64}.rule{height:1px;background:#e7dccb;margin:25px 0}
        .row{display:flex;justify-content:space-between;gap:20px;margin:9px 0}.total{font-size:20px;font-weight:700;color:#7a4e2d}
        @media print{body{padding:0;background:white}main{border:0;padding:0}}
      </style></head><body><main>
        <h1>bechedaw<span style="color:#8b4352">.</span></h1>
        <p class="muted">Payment receipt · Order #${escapeHtml(id.slice(-8))}</p>
        <div class="rule"></div>
        <h2>${escapeHtml(listing?.title ?? "Community marketplace purchase")}</h2>
        <p class="muted">Shipping address: ${escapeHtml(currentOrder.shippingAddress)}</p>
        <div class="row"><span>Transaction</span><strong>${escapeHtml(payment?.transactionId ?? "Pending")}</strong></div>
        <div class="row"><span>Payment method</span><strong>${escapeHtml(payment?.method ?? currentOrder.paymentMethod ?? "Gateway")}</strong></div>
        <div class="row"><span>Payment status</span><strong>${escapeHtml(currentOrder.paymentStatus)}</strong></div>
        <div class="rule"></div>
        <div class="row total"><span>Total paid</span><span>${escapeHtml(money(Number(payment?.amount ?? currentOrder.amount)))}</span></div>
        <p class="muted">Generated by Bechedaw. Keep this receipt for your records.</p>
      </main><script>window.onload=()=>{window.print();}</script></body></html>`);
    receiptWindow.document.close();
  }
  async function update(status: string) {
    if (!window.confirm(`Mark this order ${status}?`)) return;
    try {
      await protectedApi.patch(`/api/orders/${id}/status`, { status });
      setVersion((v) => v + 1);
      toast.success("Order updated.");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  return (
    <section className="dashboard-panel order-detail">
      <Link className="back-link" href={`/dashboard/${role}/orders`}>
        ← Orders
      </Link>
      <span className="eyebrow">Order #{id.slice(-8)}</span>
      <h2>{listing?.title ?? "Your community find"}</h2>
      <strong className="detail-price">{money(Number(order.amount))}</strong>
      <p>
        Payment: <b>{String(order.paymentStatus)}</b> · Order:{" "}
        <b>{String(order.status)}</b>
      </p>
      <p>Delivery: {String(order.shippingAddress)}</p>
      <ol className="order-timeline">
        {steps.map((step, i) => (
          <li
            className={
              steps.indexOf(String(order.status)) >= i ? "complete" : ""
            }
            key={step}
          >
            {step}
          </li>
        ))}
      </ol>
      {order.status === "shipped" && order.viewerIsBuyer === true && (
        <button className="button" onClick={() => void update("delivered")}>
          Mark as delivered
        </button>
      )}
      {order.status === "pending" && (
        <button
          className="button button-light"
          onClick={() => void update("cancelled")}
        >
          Cancel unpaid order
        </button>
      )}
      {payment?.status === "paid" && (
        <div className="receipt">
          <h3>Payment receipt</h3>
          <p>Transaction: {String(payment.transactionId)}</p>
          <p>
            Paid {money(Number(payment.amount))} through{" "}
            {String(payment.method)}
          </p>
          <button
            className="button button-light"
            onClick={printReceipt}
          >
            Print / save as PDF
          </button>
        </div>
      )}
    </section>
  );
}
export function NotificationPanel() {
  const [items, setItems] = useState<Row[]>([]);
  useEffect(() => {
    void protectedApi
      .get<{ data: Row[] }>("/api/account/notifications")
      .then((r) => setItems(r.data))
      .catch((e) => toast.error(e.message));
  }, []);
  return (
    <section className="dashboard-panel">
      <h2>Community updates</h2>
      {!items.length && <p>No notifications yet.</p>}
      {items.map((item) => (
        <button
          className={`notification-item ${item.read ? "read" : ""}`}
          key={String(item._id)}
          onClick={async () => {
            try {
              await protectedApi.patch(
                `/api/account/notifications/${item._id}/read`,
                {},
              );
              setItems(
                items.map((x) =>
                  x._id === item._id ? { ...x, read: true } : x,
                ),
              );
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
        >
          <strong>{String(item.title)}</strong>
          <span>{String(item.message)}</span>
          <small>{item.read ? "Read" : "Mark as read"}</small>
        </button>
      ))}
    </section>
  );
}

export function MessagesPanel() {
  const [threads, setThreads] = useState<Row[]>([]);
  const [active, setActive] = useState<Row | null>(null);
  const [messages, setMessages] = useState<Row[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const activeId = active?.userId ? String(active.userId) : "";
  const selectedThread = useRef("");
  useEffect(() => {
    let disposed = false;
    let pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const response = await protectedApi.get<{ data: Row[] }>("/api/messages/threads");
        if (!disposed) setThreads(response.data);
      } catch (error) {
        if (!disposed) console.error("Inbox refresh failed", error);
      } finally { pending = false; }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 4000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  useEffect(() => {
    selectedThread.current = activeId;
    if (!activeId) return;
    let disposed = false;
    let pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const response = await protectedApi.get<{ data: Row[] }>(`/api/messages/with/${activeId}`);
        if (!disposed) setMessages(response.data);
      } catch (error) {
        if (!disposed) console.error("Conversation refresh failed", error);
      } finally { pending = false; }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 3000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [activeId]);
  async function openThread(thread: Row) {
    selectedThread.current = String(thread.userId);
    setActive(thread);
    setMessages([]);
    try {
      const response = await protectedApi.get<{ data: Row[] }>(
        `/api/messages/with/${String(thread.userId)}`,
      );
      if (selectedThread.current === String(thread.userId)) setMessages(response.data);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!active || !draft.trim()) return;
    setBusy(true);
    try {
      await protectedApi.post("/api/messages", {
        recipientId: String(active.userId),
        body: draft,
      });
      if (selectedThread.current === String(active.userId)) {
        setDraft("");
        const response = await protectedApi.get<{ data: Row[] }>(`/api/messages/with/${String(active.userId)}`);
        if (selectedThread.current === String(active.userId)) setMessages(response.data);
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="dashboard-panel messages-panel">
      <div className="messages-layout">
        <div className="message-threads">
          <h2>Messages</h2>
          {!threads.length && <p>No conversations yet. Message a seller from any listing.</p>}
          {threads.map((thread) => {
            const member = thread.user as Row | null;
            return (
              <button className={active?.userId === thread.userId ? "active" : ""} key={String(thread.userId)} onClick={() => void openThread(thread)}>
                <strong>{String(member?.businessName ?? member?.name ?? "Community member")}</strong>
                <small>{String(thread.lastMessage)}</small>
              </button>
            );
          })}
        </div>
        <div className="message-conversation">
          {!active ? <p className="empty-state">Choose a conversation to reply.</p> : (
            <>
              <h3>{String((active.user as Row | null)?.businessName ?? (active.user as Row | null)?.name ?? "Community member")}</h3>
              <div className="message-list" role="log" aria-live="polite" aria-label="Conversation messages">
                {messages.map((message) => <p className={message.senderId === active.userId ? "incoming" : "outgoing"} key={String(message._id)}>{String(message.body)}</p>)}
              </div>
              <form className="message-composer" onSubmit={send}>
                <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a reply…" maxLength={2000} required />
                <button className="button" disabled={busy}>{busy ? "Sending…" : "Send reply"}</button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
export function AnalyticsCharts() {
  const [data, setData] = useState<Record<string, Row[]>>({});
  useEffect(() => {
    void protectedApi
      .get<{ data: Record<string, Row[]> }>("/api/account/analytics")
      .then((r) => setData(r.data))
      .catch((e) => toast.error(e.message));
  }, []);
  return (
    <div className="analytics-grid">
      {Object.entries({
        monthlyRevenue: "Monthly revenue",
        listingStatuses: "Listing status",
        popularCategories: "Popular categories",
        monthlyListings: "Monthly listing trends",
        approvals: "Seller applications",
      }).map(([key, title]) => {
        const rows = data[key] ?? [];
        if (!rows.length) return null;
        const max = Math.max(
          ...rows.map((r) => Number(r.revenue ?? r.count ?? 0)),
          1,
        );
        return (
          <section className="dashboard-panel" key={key}>
            <h3>{title}</h3>
            <div className="bar-chart" role="img" aria-label={title}>
              {rows.map((row) => {
                const value = Number(row.revenue ?? row.count ?? 0);
                return (
                  <div key={String(row._id)}>
                    <span>{String(row.name ?? row._id)}</span>
                    <i
                      style={{ width: `${Math.max(2, (value / max) * 100)}%` }}
                    />
                    <strong>
                      {key === "monthlyRevenue" ? money(value) : value}
                    </strong>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
export function PersonDetail({ id }: { id: string }) {
  const [data, setData] = useState<{
    user: AppUser;
    orders: Row[];
    listings: Row[];
  } | null>(null);
  useEffect(() => {
    void protectedApi
      .get<{ data: typeof data }>(`/api/admin/users/${id}`)
      .then((r) => setData(r.data))
      .catch((e) => toast.error(e.message));
  }, [id]);
  return data ? (
    <section className="dashboard-panel">
      <h2>{data.user.name}</h2>
      <p>
        {data.user.email} · {data.user.role}
      </p>
      <h3>{data.orders.length} orders</h3>
      {data.orders.map((o) => (
        <p key={String(o._id)}>
          {String(o._id)} · {money(Number(o.amount))} · {String(o.status)}
        </p>
      ))}
      <h3>{data.listings.length} listings</h3>
      {data.listings.map((l) => (
        <p key={String(l._id)}>
          {String(l.title)} · {String(l.status)}
        </p>
      ))}
    </section>
  ) : (
    <p>Loading community member…</p>
  );
}
export function CategoryEdit({
  row,
  refresh,
}: {
  row: Row;
  refresh: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(String(row.name ?? ""));
  const [description, setDescription] = useState(String(row.description ?? ""));
  const [image, setImage] = useState(String(row.image ?? ""));
  const [active, setActive] = useState(row.isActive !== false);
  return (
    <>
      <button onClick={() => setOpen(!open)}>Edit</button>
      {open && (
        <form
          className="review-composer"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await protectedApi.patch(
                `/api/admin/categories/${row._id ?? row.id}`,
                { name, description, image, isActive: active },
              );
              setOpen(false);
              refresh();
              toast.success("Category updated.");
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
        >
          <input
            required
            minLength={2}
            aria-label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            aria-label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            type="url"
            aria-label="Image URL"
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />
          <label>
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Active
          </label>
          <button>Save</button>
        </form>
      )}
    </>
  );
}

export function SellerAccountsPanel(){const [sellers,setSellers]=useState<Row[]>([]);const [status,setStatus]=useState('');const [version,setVersion]=useState(0);useEffect(()=>{void protectedApi.get<{data:Row[]}>(`/api/admin/sellers?status=${status}`).then(r=>setSellers(r.data)).catch(e=>toast.error(e.message))},[status,version]);return <section className="seller-accounts"><h3>Seller accounts</h3><select aria-label="Seller account status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All sellers</option>{['pending','approved','rejected'].map(x=><option key={x}>{x}</option>)}</select>{sellers.map(seller=><div className="seller-account" key={String(seller.id)}><Link href={`/dashboard/admin/users/${seller.id}`}>{String(seller.name)} · {String(seller.email)}</Link><span className="status-pill">{String(seller.sellerStatus)}</span><button onClick={async()=>{if(!window.confirm(`${seller.isBanned?'Restore':'Suspend'} this seller?`))return;try{await protectedApi.patch(`/api/admin/users/${seller.id}/ban`,{isBanned:!seller.isBanned});setVersion(v=>v+1)}catch(e){toast.error((e as Error).message)}}}>{seller.isBanned?'Restore':'Suspend'}</button></div>)}</section>}
