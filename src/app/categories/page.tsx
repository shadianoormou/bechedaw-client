import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, Layers3 } from "lucide-react";
import { publicApi } from "@/lib/api";
import { demoCategories } from "@/lib/demo";
import type { Category } from "@/lib/types";
export const metadata: Metadata = { title: "Explore categories" };
export default async function CategoriesPage() {
  let categories: Category[];
  try {
    categories = (await publicApi.categories()).data;
  } catch {
    categories = [];
  }
  if (!categories.length) categories = [];
  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">
            <Layers3 size={13} /> A place for every good thing
          </span>
          <h1>Find your kind of good.</h1>
          <p>Browse a few thoughtful corners of the community marketplace.</p>
        </div>
        <div className="category-page-grid">
          {categories.map((category, index) => (
            <Link
              className="category-page-card"
              key={category.id ?? category._id ?? category.name}
              href={`/listings?category=${encodeURIComponent(category.id ?? category._id ?? "")}`}
            >
              <div className="category-page-image">
                <Image
                  fill
                  sizes="(max-width: 700px) 100vw, 33vw"
                  src={
                    category.image ||
                    demoCategories[index % demoCategories.length]!.image
                  }
                  alt=""
                />
              </div>
              <div>
                <span className="eyebrow">
                  Category {String(index + 1).padStart(2, "0")}
                </span>
                <h2>{category.name}</h2>
                <p>{category.description}</p>
              </div>
              <span className="circle-arrow">
                <ArrowUpRight size={18} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
