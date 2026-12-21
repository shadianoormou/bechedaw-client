"use client";

import { useEffect, useState } from "react";
import { Filter, Search, SlidersHorizontal } from "lucide-react";
import { ListingCard } from "@/components/listing-card";

import { publicApi } from "@/lib/api";
import type { Category, Listing } from "@/lib/types";

export function ListingsExplorer({
  initialQuery = "",
  initialCategory = "",
}: {
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [condition, setCondition] = useState("");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    void publicApi
      .categories()
      .then((value) => setCategories(value.data))
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    let active = true;

    const params = new URLSearchParams({
      page: String(page),
      limit: "12",
      sort,
    });
    if (query.trim()) params.set("q", query.trim());
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    if (location.trim()) params.set("location", location.trim());
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    void publicApi
      .listings(params.toString())
      .then((result) => {
        if (!active) return;
        setError("");
        setListings(result.data);
        setPages(result.pagination.pages);
        setTotal(result.pagination.total);
      })
      .catch((error: Error) => {
        if (!active) return;
        setListings([]);
        setPages(1);
        setTotal(0);
        setError(error.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [query, category, condition, location, sort, page, minPrice, maxPrice]);

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">Thoughtful finds, close by</span>
          <h1>Browse the good stuff.</h1>
          <p>
            Every listing has a story. Find the next chapter that fits your
            home, your life, and your budget.
          </p>
        </div>
        <form
          className="listing-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
          }}
        >
          <label className="search-field">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => {
                setBusy(true);
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="What are you looking for?"
            />
          </label>
          <label>
            <Filter size={15} />
            <select
              value={category}
              onChange={(event) => {
                setBusy(true);
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option
                  value={item.id ?? item._id ?? ""}
                  key={item.id ?? item._id ?? item.name}
                >
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <select
              value={condition}
              onChange={(event) => {
                setBusy(true);
                setCondition(event.target.value);
                setPage(1);
              }}
            >
              <option value="">Any condition</option>
              <option value="new">New</option>
              <option value="like-new">Like new</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
          </label>
          <label>
            <input
              className="location-filter"
              value={location}
              onChange={(event) => {
                setBusy(true);
                setLocation(event.target.value);
                setPage(1);
              }}
              placeholder="Location"
            />
          </label>
          <label>
            <input
              aria-label="Minimum price"
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => {
                setBusy(true);
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Min ৳"
            />
          </label>
          <label>
            <input
              aria-label="Maximum price"
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => {
                setBusy(true);
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ৳"
            />
          </label>
          <label>
            <SlidersHorizontal size={15} />
            <select
              value={sort}
              onChange={(event) => {
                setBusy(true);
                setSort(event.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="popular">Most viewed</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </form>
        <div className="results-summary">
          <span>
            {busy
              ? "Finding thoughtful picks…"
              : `${total} ${total === 1 ? "find" : "finds"} to explore`}
          </span>
          <span>Good things, second lives.</span>
        </div>
        {error && (
          <p className="api-error" role="alert">
            {error}
          </p>
        )}
        {busy ? (
          <div className="listing-grid">
            {Array.from({ length: 8 }, (_, index) => (
              <div className="listing-skeleton" key={index} />
            ))}
          </div>
        ) : listings.length ? (
          <div className="listing-grid">
            {listings.map((item) => (
              <ListingCard
                key={item.id ?? item._id ?? item.title}
                listing={item}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>Nothing here just yet</span>
            <h2>Try another search</h2>
            <p>
              Adjust your filters or check back as new community finds arrive.
            </p>
            <button
              className="button"
              onClick={() => {
                setQuery("");
                setCategory("");
                setCondition("");
                setLocation("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        {pages > 1 && (
          <nav className="pagination" aria-label="Listing pages">
            <button
              disabled={page === 1}
              onClick={() => setPage((value) => value - 1)}
            >
              Previous
            </button>
            <span>
              Page {page} of {pages}
            </span>
            <button
              disabled={page === pages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
