"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";

const navigationLinks = [
  { label: "COLLECTION", href: "/#collection" },
  { label: "OUR STORY", href: "/#about" },
  { label: "CONTACT", href: "/#newsletter" },
];

export default function SiteHeader({
  logoHref = "/",
  showSearch = false,
}: {
  logoHref?: string;
  showSearch?: boolean;
}) {
  const { cartCount, isCartOpen, isCartReady, openCart } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileNavigationRef = useRef<HTMLDivElement | null>(null);
  const wasMenuOpenRef = useRef(false);

  const focusCollectionSearch = () => {
    setIsMenuOpen(false);
    requestAnimationFrame(() => {
      const searchInput = document.getElementById("collection-search");
      if (!(searchInput instanceof HTMLInputElement)) return;

      searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
      searchInput.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    if (isMenuOpen) {
      wasMenuOpenRef.current = true;
      mobileNavigationRef.current
        ?.querySelector<HTMLElement>("a, button")
        ?.focus();
      return;
    }

    if (
      wasMenuOpenRef.current &&
      mobileNavigationRef.current?.contains(document.activeElement)
    ) {
      menuButtonRef.current?.focus({ preventScroll: true });
    }
    wasMenuOpenRef.current = false;
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isMenuOpen]);

  const renderNavigationLinks = (onNavigate?: () => void) =>
    navigationLinks.map(({ label, href }) => (
      <Link
        key={label}
        href={href}
        onClick={onNavigate}
        className="transition-colors hover:text-[#6B5A49]"
      >
        {label}
      </Link>
    ));

  return (
    <header className="relative z-40 flex items-center justify-between border-b border-black/10 px-6 py-6 md:px-12">
      <nav
        aria-label="Main navigation"
        className="hidden gap-8 text-[11px] tracking-[0.15em] md:flex"
      >
        {renderNavigationLinks()}
      </nav>

      <button
        ref={menuButtonRef}
        type="button"
        onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-controls="mobile-navigation"
        aria-expanded={isMenuOpen}
        className="flex h-10 w-10 items-center justify-center md:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-5 w-5"
        >
          {isMenuOpen ? (
            <path d="m6 6 12 12M18 6 6 18" />
          ) : (
            <path d="M3 7h18M3 12h18M3 17h18" />
          )}
        </svg>
      </button>

      <div
        ref={mobileNavigationRef}
        id="mobile-navigation"
        hidden={!isMenuOpen}
        className="absolute left-0 right-0 top-full border-b border-black/10 bg-[#F6F3EE] px-6 py-5 shadow-sm md:hidden"
      >
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-5 text-[11px] tracking-[0.15em]"
        >
          {renderNavigationLinks(() => setIsMenuOpen(false))}
          {showSearch && (
            <button
              type="button"
              onClick={focusCollectionSearch}
              aria-controls="collection-search"
              className="w-fit transition-colors hover:text-[#6B5A49]"
            >
              SEARCH THE COLLECTION
            </button>
          )}
        </nav>
      </div>

      <Link
        href={logoHref}
        className="absolute left-1/2 -translate-x-1/2 font-serif text-2xl tracking-[0.18em] sm:text-3xl"
      >
        ATELIER
      </Link>

      <div className="ml-auto flex items-center gap-5 text-[11px] tracking-widest">
        {showSearch && (
          <button
            type="button"
            onClick={focusCollectionSearch}
            aria-controls="collection-search"
            className="hidden transition-colors hover:text-[#6B5A49] md:inline"
          >
            SEARCH
          </button>
        )}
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
          className="transition-colors hover:text-[#6B5A49]"
        >
          BAG ({isCartReady ? cartCount : "…"})
        </button>
      </div>
    </header>
  );
}
