import type { Metadata } from "next";
import { ListingsExplorer } from "@/components/listings-explorer";

export const metadata: Metadata = { title: "Browse listings" };

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  return (
    <ListingsExplorer
      initialQuery={typeof query.q === "string" ? query.q : ""}
      initialCategory={typeof query.category === "string" ? query.category : ""}
    />
  );
}
