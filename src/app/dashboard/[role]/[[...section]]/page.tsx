import { Dashboard } from "@/components/dashboard";

export default async function DashboardRoute({ params }: { params: Promise<{ role: string; section?: string[] }> }) {
  const { role, section } = await params;
  return <Dashboard role={role} section={section?.[0] ?? "overview"} />;
}
