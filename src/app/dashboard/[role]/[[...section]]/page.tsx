import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, connectAuthDatabase } from "@/lib/auth";
import { Dashboard } from "@/components/dashboard";

export default async function DashboardRoute({
  params,
}: {
  params: Promise<{ role: string; section?: string[] }>;
}) {
  const { role, section } = await params;
  if (!["user", "seller", "admin"].includes(role)) redirect("/unauthorized");
  await connectAuthDatabase();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const account = session.user as typeof session.user & {
    role?: string;
    sellerStatus?: string;
    isBanned?: boolean;
  };
  if (account.isBanned) redirect("/unauthorized");
  const effectiveRole =
    account.role === "seller" && account.sellerStatus !== "approved"
      ? "user"
      : (account.role ?? "user");
  if (effectiveRole !== role)
    redirect(
      account.role === "seller" && account.sellerStatus !== "approved"
        ? "/dashboard/user/become-seller"
        : "/unauthorized",
    );
  return (
    <Dashboard
      role={role}
      section={section?.[0] ?? "overview"}
      segments={section ?? []}
    />
  );
}
