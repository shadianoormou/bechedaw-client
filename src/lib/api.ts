import { authClient } from "@/lib/auth-client";

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 500,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { protected?: boolean } = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("content-type"))
    headers.set("content-type", "application/json");
  if (options.protected) {
    const { data, error } = await authClient.token();
    if (error || !data?.token) throw new ApiError("Sign in to continue.", 401);
    headers.set("authorization", `Bearer ${data.token}`);
  }
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "The marketplace service is unavailable. Check the API server and try again.",
      503,
    );
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new ApiError(
      payload.message ?? "The request could not be completed.",
      response.status,
    );
  return payload as T;
}

export const publicApi = {
  categories: () =>
    apiRequest<{ data: import("@/lib/types").Category[] }>("/api/categories"),
  listings: (query = "") =>
    apiRequest<{
      data: import("@/lib/types").Listing[];
      pagination: { page: number; pages: number; total: number };
    }>(`/api/listings${query ? `?${query}` : ""}`),
  featured: () =>
    apiRequest<{ data: import("@/lib/types").Listing[] }>(
      "/api/listings/featured",
    ),
  testimonials: () =>
    apiRequest<{
      data: {
        _id: string;
        rating: number;
        comment: string;
        reviewerName: string;
        reviewerImage?: string;
        listingTitle: string;
      }[];
    }>("/api/testimonials"),
  listing: (id: string) =>
    apiRequest<{ data: import("@/lib/types").Listing }>(`/api/listings/${id}`),
  chat: (message: string) =>
    apiRequest<{
      data: { answer: string; listings: import("@/lib/types").Listing[] };
    }>("/api/assistant/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
};

export const protectedApi = {
  me: () =>
    apiRequest<{ data: import("@/lib/types").AppUser }>("/api/account/me", {
      protected: true,
    }),
  overview: () =>
    apiRequest<{ data: Record<string, unknown> }>("/api/account/overview", {
      protected: true,
    }),
  orders: () =>
    apiRequest<{ data: import("@/lib/types").Order[] }>("/api/orders", {
      protected: true,
    }),
  listings: (query = "") =>
    apiRequest<{ data: import("@/lib/types").Listing[] }>(
      `/api/admin/listings${query ? `?${query}` : ""}`,
      { protected: true },
    ),
  checkout: (listingId: string, shippingAddress: string) =>
    apiRequest<{ data: { orderId: string; checkoutUrl: string } }>(
      "/api/orders/checkout",
      {
        method: "POST",
        body: JSON.stringify({ listingId, shippingAddress }),
        protected: true,
      },
    ),
  applySeller: (input: { businessName: string; businessDescription: string }) =>
    apiRequest<{ message: string }>("/api/account/seller-application", {
      method: "POST",
      body: JSON.stringify(input),
      protected: true,
    }),
  get: <T>(path: string) => apiRequest<T>(path, { protected: true }),
  post: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, {
      method: "POST",
      body: JSON.stringify(body),
      protected: true,
    }),
  patch: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, {
      method: "PATCH",
      body: JSON.stringify(body),
      protected: true,
    }),
  delete: <T>(path: string) =>
    apiRequest<T>(path, { method: "DELETE", protected: true }),
};
