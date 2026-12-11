"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export default function HomeHeader() {
  const { cartCount, isCartOpen, isCartReady, openCart } = useCart();

  const focusCollectionSearch = () => {
    const searchInput = document.getElementById("collection-search");
    if (!(searchInput instanceof HTMLInputElement)) return;

    searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
    searchInput.focus({ preventScroll: true });
  };

  return (
    <header className="flex items-center justify-between border-b border-black/10 px-6 py-6 md:px-12">
      <nav
        aria-label="Main navigation"
        className="hidden gap-8 text-[11px] tracking-[0.15em] md:flex"
      >
        <Link href="/#collection">COLLECTION</Link>
        <Link href="/#about">OUR STORY</Link>
        <Link href="/#newsletter">CONTACT</Link>
      </nav>

      <Link
        href="/#home"
        className="absolute left-1/2 -translate-x-1/2 font-serif text-3xl tracking-[0.18em]"
      >
        ATELIER
      </Link>

      <div className="ml-auto flex gap-5 text-[11px] tracking-widest">
        <button
          type="button"
          onClick={focusCollectionSearch}
          aria-controls="collection-search"
          className="hidden transition hover:text-[#6B5A49] sm:inline"
        >
          SEARCH
        </button>
        <button
          type="button"
          onClick={openCart}
          aria-label={
            isCartReady
              ? `Open shopping bag with ${cartCount} ${cartCount === 1 ? "item" : "items"}`
              : "Restoring shopping bag"
          }
          aria-haspopup="dialog"
          aria-expanded={isCartOpen}
          aria-busy={!isCartReady}
          disabled={!isCartReady}
          className="transition hover:text-[#6B5A49]"
        >
          BAG ({isCartReady ? cartCount : "…"})
        </button>
      </div>
    </header>
  );
}
