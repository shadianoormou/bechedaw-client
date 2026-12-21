"use client";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
export function MyOrdersLink() {
  const { data: session } = authClient.useSession();
  const user = session?.user as
    { role?: string; sellerStatus?: string } | undefined;
  const href =
    user?.role === "admin"
      ? "/dashboard/admin/orders"
      : user?.role === "seller" && user.sellerStatus === "approved"
        ? "/dashboard/seller/purchases"
        : "/dashboard/user/orders";
  return (
    <Link className="soft-link" href={href}>
      View my orders
    </Link>
  );
}
