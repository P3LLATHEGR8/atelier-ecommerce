"use client";

import { useRef, useState } from "react";
import Link from "next/link";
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

export default function Home() {
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("featured");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { cartCount, isCartOpen, openCart, addToCart } = useCart();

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

  const focusCollectionSearch = () => {
    searchInputRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    searchInputRef.current?.focus({ preventScroll: true });
  };

  return (
    <main className="min-h-screen bg-[#F6F3EE] text-[#252525]">
      {/* Announcement */}
      <div className="bg-[#252525] px-4 py-3 text-center text-[10px] tracking-[0.2em] text-white">
        COMPLIMENTARY SHIPPING ON ORDERS OVER $200
      </div>

      {/* Navigation */}
      <header className="flex items-center justify-between border-b border-black/10 px-6 py-6 md:px-12">
        <nav className="hidden gap-8 text-[11px] tracking-[0.15em] md:flex">
          <a href="#collection">COLLECTION</a>
          <a href="#about">OUR STORY</a>
          <a href="#newsletter">CONTACT</a>
        </nav>

        <a
          href="#home"
          className="absolute left-1/2 -translate-x-1/2 font-serif text-3xl tracking-[0.18em]"
        >
          ATELIER
        </a>

        <div className="ml-auto flex gap-5 text-[11px] tracking-widest">
          <button
            type="button"
            onClick={focusCollectionSearch}
            aria-controls="collection-search"
            className="hidden transition hover:text-[#8C7967] sm:inline"
          >
            SEARCH
          </button>
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag with ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            aria-haspopup="dialog"
            aria-expanded={isCartOpen}
            className="transition hover:text-[#8C7967]"
          >
            BAG ({cartCount})
          </button>
        </div>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative flex min-h-[620px] items-center overflow-hidden bg-[#D9D0C4] md:min-h-[720px]"
      >
        <img
          src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=2000&q=90"
          alt="Editorial fashion collection"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/20" />

        <div className="relative z-10 max-w-2xl px-8 py-24 text-white md:px-20">
          <p className="mb-6 text-[11px] tracking-[0.3em]">
            THE ART OF EVERYDAY DRESSING
          </p>

          <h1 className="font-serif text-6xl leading-[1.05] md:text-8xl">
            Less, but
            <br />
            better.
          </h1>

          <p className="mt-7 max-w-sm text-sm leading-7 text-white/90">
            Thoughtfully selected pieces. Timeless silhouettes.
            A wardrobe built around the art of simplicity.
          </p>

          <a
            href="#collection"
            className="mt-9 inline-block border border-white px-9 py-4 text-[10px] tracking-[0.2em] transition hover:bg-white hover:text-black"
          >
            EXPLORE THE COLLECTION
          </a>
        </div>
      </section>

      {/* Introduction */}
      <section className="px-6 py-24 text-center md:px-20 md:py-32">
        <p className="mb-5 text-[10px] tracking-[0.3em] text-[#8C7967]">
          A DIFFERENT APPROACH
        </p>

        <h2 className="mx-auto max-w-3xl font-serif text-4xl leading-tight md:text-6xl">
          Designed for those who find beauty in simplicity.
        </h2>

        <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-[#77716B]">
          ATELIER is a contemporary fashion destination celebrating
          considered design, quality craftsmanship and effortless
          personal expression.
        </p>
      </section>

      {/* Collection */}
      <section id="collection" className="px-6 pb-28 md:px-12">
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 text-[10px] tracking-[0.25em] text-[#8C7967]">
              CURATED FOR YOU
            </p>

            <h2 className="font-serif text-4xl md:text-5xl">
              The collection
            </h2>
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
                    : "border-transparent text-[#8C7967] hover:border-black"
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
                ref={searchInputRef}
                id="collection-search"
                type="text"
                inputMode="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by name or category"
                className="min-w-0 flex-1 bg-transparent py-3 pr-3 text-sm outline-none placeholder:text-[#8C7967]/75 focus-visible:ring-1 focus-visible:ring-[#8C7967]"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="px-2 py-3 text-[9px] tracking-[0.16em] text-[#8C7967] transition hover:text-[#252525]"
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
              onChange={(event) =>
                setSortOption(event.target.value as SortOption)
              }
              className="mt-2 w-full border-b border-black/40 bg-transparent py-3 pr-2 text-xs tracking-[0.08em] outline-none focus-visible:ring-1 focus-visible:ring-[#8C7967]"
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
            className="text-[9px] tracking-[0.18em] text-[#77716B]"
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
                <div className="relative aspect-[3/4] overflow-hidden bg-[#E9E4DC]">
                  <Link
                    href={`/products/${product.slug}`}
                    aria-label={`View ${product.name}`}
                    className="block h-full w-full"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </Link>

                  <span className="absolute left-3 top-3 bg-[#F6F3EE] px-2 py-2 text-[8px] tracking-widest">
                    {product.label}
                  </span>

                  <button
                    type="button"
                    onClick={() => addToCart(product.id)}
                    aria-label={`Add ${product.name} to bag`}
                    className="absolute bottom-0 left-0 w-full bg-[#252525] py-4 text-[9px] tracking-[0.2em] text-white transition hover:bg-[#8C7967]"
                  >
                    ADD TO BAG
                  </button>
                </div>

                <div className="mt-5">
                  <p className="text-[9px] tracking-[0.2em] text-[#8C7967]">
                    {product.category}
                  </p>

                  <div className="mt-2 flex flex-wrap justify-between gap-2">
                    <h3 className="text-xs">
                      <Link
                        href={`/products/${product.slug}`}
                        className="transition hover:text-[#8C7967]"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <p className="text-xs">${product.price.toFixed(2)}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div
            role="status"
            className="bg-[#E9E4DC] px-6 py-16 text-center md:py-20"
          >
            <p className="mb-4 text-[10px] tracking-[0.25em] text-[#8C7967]">
              YOUR SEARCH
            </p>
            <h3 className="font-serif text-3xl md:text-4xl">
              No pieces found.
            </h3>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#77716B]">
              Try another name or category, or clear your filters to explore
              the full collection.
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

      {/* Brand Story */}
      <section
        id="about"
        className="grid bg-[#E9E4DC] md:grid-cols-2"
      >
        <div className="flex min-h-[400px] flex-col justify-center px-8 py-20 md:px-20">
          <p className="mb-5 text-[10px] tracking-[0.25em] text-[#8C7967]">
            OUR PHILOSOPHY
          </p>

          <h2 className="font-serif text-5xl leading-tight">
            Timeless is
            <br />
            always in style.
          </h2>

          <p className="mt-7 max-w-md text-sm leading-8 text-[#77716B]">
            We believe great style is not about having more.
            It is about choosing better. Every detail matters,
            every piece has a purpose.
          </p>

          <a
            href="#collection"
            className="mt-9 w-fit border-b border-black pb-2 text-[10px] tracking-widest"
          >
            DISCOVER OUR WORLD
          </a>
        </div>

        <div className="min-h-[400px]">
          <img
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=85"
            alt="Contemporary fashion and personal style"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* Newsletter */}
      <section
        id="newsletter"
        className="px-6 py-28 text-center md:py-36"
      >
        <p className="mb-5 text-[10px] tracking-[0.25em] text-[#8C7967]">
          STAY IN THE KNOW
        </p>

        <h2 className="font-serif text-4xl md:text-5xl">
          A little more ATELIER.
        </h2>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#77716B]">
          Discover new arrivals, thoughtful edits and stories
          from our world.
        </p>

        <form className="mx-auto mt-9 flex max-w-md border-b border-black">
          <input
            type="email"
            placeholder="Your email address"
            className="min-w-0 flex-1 bg-transparent px-2 py-4 text-sm outline-none"
          />
          <button
            type="submit"
            className="px-4 text-[10px] tracking-widest"
          >
            SUBSCRIBE
          </button>
        </form>
      </section>

      {/* Footer */}
      <footer className="flex flex-col items-center justify-between gap-6 border-t border-black/10 px-8 py-10 text-center md:flex-row md:px-12">
        <a href="#home" className="font-serif text-2xl tracking-[0.2em]">
          ATELIER
        </a>

        <p className="text-[10px] tracking-widest text-[#77716B]">
          © 2026 ATELIER. A PORTFOLIO DEMONSTRATION PROJECT.
        </p>

        <a
          href="#home"
          className="text-[10px] tracking-widest"
        >
          BACK TO TOP ↑
        </a>
      </footer>
    </main>
  );
}
