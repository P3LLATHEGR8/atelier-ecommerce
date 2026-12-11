"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/cart-provider";
import { products } from "@/lib/products";

const categories = ["All", "Clothing", "Accessories"] as const;
type CategoryFilter = (typeof categories)[number];
type SortOption =
  | "featured"
  | "price-low-high"
  | "price-high-low"
  | "name-a-z"
  | "name-z-a";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
  { value: "name-a-z", label: "Name: A to Z" },
  { value: "name-z-a", label: "Name: Z to A" },
];

export default function CollectionExperience() {
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("featured");
  const { addToCart, isCartReady } = useCart();

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "All" || product.type === activeCategory;
    const matchesSearch =
      normalizedSearch.length === 0 ||
      [product.name, product.category, product.type].some((field) =>
        field.toLowerCase().includes(normalizedSearch)
      );

    return matchesCategory && matchesSearch;
  });
  const sortedProducts = [...filteredProducts];

  switch (sortOption) {
    case "price-low-high":
      sortedProducts.sort((a, b) => a.price - b.price);
      break;
    case "price-high-low":
      sortedProducts.sort((a, b) => b.price - a.price);
      break;
    case "name-a-z":
      sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "name-z-a":
      sortedProducts.sort((a, b) => b.name.localeCompare(a.name));
      break;
  }

  const hasActiveFilters =
    normalizedSearch.length > 0 ||
    activeCategory !== "All" ||
    sortOption !== "featured";

  const clearFilters = () => {
    setSearchQuery("");
    setActiveCategory("All");
    setSortOption("featured");
  };

  return (
    <section id="collection" className="px-6 pb-28 md:px-12">
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-3 text-[10px] tracking-[0.25em] text-[#6B5A49]">
            CURATED FOR YOU
          </p>
          <h2 className="font-serif text-4xl md:text-5xl">The collection</h2>
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-5"
        >
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`border-b pb-2 text-[10px] tracking-widest transition ${
                activeCategory === category
                  ? "border-black text-black"
                  : "border-transparent text-[#6B5A49] hover:border-black"
              }`}
            >
              {category.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-7 grid gap-6 border-y border-black/10 py-6 md:grid-cols-[minmax(0,1fr)_minmax(220px,280px)] md:items-end">
        <div>
          <label
            htmlFor="collection-search"
            className="text-[10px] tracking-[0.18em]"
          >
            SEARCH THE COLLECTION
          </label>
          <div className="mt-2 flex max-w-xl items-center border-b border-black/40">
            <input
              id="collection-search"
              type="search"
              inputMode="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name or category"
              className="min-w-0 flex-1 bg-transparent py-3 pr-3 text-sm placeholder:text-[#6B5A49] focus-visible:ring-1 focus-visible:ring-[#6B5A49]"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="px-2 py-3 text-[9px] tracking-[0.16em] text-[#6B5A49] transition hover:text-[#252525]"
              >
                CLEAR
              </button>
            )}
          </div>
        </div>

        <label htmlFor="collection-sort" className="block">
          <span className="text-[10px] tracking-[0.18em]">SORT BY</span>
          <select
            id="collection-sort"
            value={sortOption}
            onChange={(event) => {
              const nextOption = sortOptions.find(
                (option) => option.value === event.currentTarget.value
              );
              if (nextOption) setSortOption(nextOption.value);
            }}
            className="mt-2 w-full border-b border-black/40 bg-transparent py-3 pr-2 text-xs tracking-[0.08em] focus-visible:ring-1 focus-visible:ring-[#6B5A49]"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <p
          aria-live="polite"
          className="text-[9px] tracking-[0.18em] text-[#6B625A]"
        >
          SHOWING {sortedProducts.length}{" "}
          {sortedProducts.length === 1 ? "PIECE" : "PIECES"}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="border-b border-black/40 pb-1 text-[9px] tracking-[0.16em] transition hover:border-black"
          >
            CLEAR FILTERS
          </button>
        )}
      </div>

      {sortedProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {sortedProducts.map((product) => (
            <article key={product.id} className="group">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#E9E4DC]">
                <Link
                  href={`/products/${product.slug}`}
                  aria-label={`View ${product.name}`}
                  className="relative block h-full w-full"
                >
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className={`transition duration-700 group-hover:scale-105 ${
                      product.type === "Accessories"
                        ? "object-contain p-5"
                        : "object-cover"
                    }`}
                  />
                </Link>

                <span className="absolute left-3 top-3 bg-[#F6F3EE] px-2 py-2 text-[8px] tracking-widest">
                  {product.label}
                </span>

                <button
                  type="button"
                  onClick={() => addToCart(product.id)}
                  disabled={!isCartReady}
                  aria-label={`Add ${product.name} to bag`}
                  className="absolute bottom-3 left-3 right-3 hidden translate-y-2 bg-[#252525] py-4 text-[9px] tracking-[0.2em] text-white opacity-0 transition-all duration-300 hover:bg-[#6B5A49] disabled:cursor-wait disabled:opacity-70 md:block md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100"
                >
                  ADD TO BAG
                </button>
              </div>

              <div className="mt-5">
                <p className="text-[9px] tracking-[0.2em] text-[#6B5A49]">
                  {product.category}
                </p>
                <div className="mt-2 flex flex-wrap justify-between gap-2">
                  <h3 className="text-xs">
                    <Link
                      href={`/products/${product.slug}`}
                      className="transition hover:text-[#6B5A49]"
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <p className="text-xs">${product.price.toFixed(2)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(product.id)}
                  disabled={!isCartReady}
                  aria-label={`Add ${product.name} to bag`}
                  className="mt-4 flex min-h-11 w-full items-center justify-center border border-[#252525] text-[9px] tracking-[0.18em] transition-colors hover:bg-[#252525] hover:text-white disabled:cursor-wait disabled:opacity-70 md:hidden"
                >
                  ADD TO BAG
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          role="status"
          className="bg-[#E9E4DC] px-6 py-16 text-center md:py-20"
        >
          <p className="mb-4 text-[10px] tracking-[0.25em] text-[#6B5A49]">
            YOUR SEARCH
          </p>
          <h3 className="font-serif text-3xl md:text-4xl">No pieces found.</h3>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#6B625A]">
            Try another name or category, or clear your filters to explore the
            full collection.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-8 border-b border-black pb-2 text-[10px] tracking-[0.2em]"
          >
            CLEAR SEARCH &amp; FILTERS
          </button>
        </div>
      )}
    </section>
  );
}
