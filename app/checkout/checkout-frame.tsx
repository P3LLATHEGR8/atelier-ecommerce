"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export default function CheckoutFrame({
  children,
  cartCount,
  isCartOpen,
  isCartReady,
  openCart,
}: {
  children: ReactNode;
  cartCount: number;
  isCartOpen: boolean;
  isCartReady: boolean;
  openCart: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#F6F3EE] text-[#252525]">
      <div className="bg-[#252525] px-4 py-3 text-center text-[10px] tracking-[0.2em] text-white print:hidden">
        COMPLIMENTARY SHIPPING ON ORDERS OVER $200
      </div>

      <header className="grid grid-cols-3 items-center border-b border-black/10 px-6 py-6 md:px-12 print:hidden">
        <Link
          href="/#collection"
          className="justify-self-start text-[9px] tracking-[0.14em] transition hover:text-[#6B5A49] sm:text-[10px]"
        >
          <span className="sm:hidden">SHOP</span>
          <span className="hidden sm:inline">CONTINUE SHOPPING</span>
        </Link>
        <Link
          href="/"
          className="justify-self-center font-serif text-2xl tracking-[0.18em] md:text-3xl"
        >
          ATELIER
        </Link>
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
          className="justify-self-end text-[9px] tracking-[0.12em] transition hover:text-[#6B5A49] sm:text-[11px] sm:tracking-widest"
        >
          BAG ({isCartReady ? cartCount : "…"})
        </button>
      </header>

      {children}

      <footer className="border-t border-black/10 px-6 py-8 md:px-12 print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row">
          <Link href="/" className="font-serif text-xl tracking-[0.2em]">
            ATELIER
          </Link>
          <p className="text-[9px] tracking-[0.12em] text-[#6B625A]">
            DEMONSTRATION CHECKOUT — NO PAYMENT IS PROCESSED
          </p>
          <Link
            href="/#collection"
            className="text-[9px] tracking-[0.15em] transition hover:text-[#6B5A49]"
          >
            BACK TO COLLECTION
          </Link>
        </div>
      </footer>
    </main>
  );
}
