"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import CheckoutFrame from "../checkout-frame";
import { useCart } from "@/components/cart-provider";
import {
  DEMO_ORDER_STORAGE_KEY,
  isDemoOrder,
  type DemoOrder,
} from "@/lib/demo-order";
import { formatPrice, products } from "@/lib/products";

type ConfirmationState =
  | { status: "loading" }
  | { status: "unavailable"; message: string }
  | { status: "ready"; order: DemoOrder };

const SERVER_SNAPSHOT = "__atelier_confirmation_server_snapshot__";
const STORAGE_ERROR = "__atelier_confirmation_storage_error__";

function subscribeToOrder(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getOrderSnapshot(): string | null | typeof STORAGE_ERROR {
  try {
    return window.sessionStorage.getItem(DEMO_ORDER_STORAGE_KEY);
  } catch {
    return STORAGE_ERROR;
  }
}

function getServerOrderSnapshot(): typeof SERVER_SNAPSHOT {
  return SERVER_SNAPSHOT;
}

function getConfirmationState(
  serialized: string | null | typeof SERVER_SNAPSHOT | typeof STORAGE_ERROR
): ConfirmationState {
  if (serialized === SERVER_SNAPSHOT) return { status: "loading" };
  if (serialized === STORAGE_ERROR) {
    return {
      status: "unavailable",
      message:
        "Your browser couldn’t access the session confirmation. No order has been placed.",
    };
  }
  if (serialized === null) {
    return {
      status: "unavailable",
      message:
        "This page is available after a successful demo checkout in this browser tab. No order has been placed.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return {
      status: "unavailable",
      message:
        "The saved confirmation could not be read. No order has been placed.",
    };
  }

  if (!isDemoOrder(parsed)) {
    return {
      status: "unavailable",
      message:
        "The saved confirmation could not be verified. No order has been placed.",
    };
  }

  return { status: "ready", order: parsed };
}

function shippingDescription(shipping: DemoOrder["shipping"]) {
  if (shipping === "complimentary") return "Complimentary standard shipping";
  if (shipping === "standard") return "Standard demo delivery";
  return "Express demo delivery";
}

export default function CheckoutConfirmation() {
  const { cartCount, isCartOpen, isCartReady, openCart } = useCart();
  const serializedOrder = useSyncExternalStore(
    subscribeToOrder,
    getOrderSnapshot,
    getServerOrderSnapshot
  );
  const confirmation = useMemo(
    () => getConfirmationState(serializedOrder),
    [serializedOrder]
  );

  const frameProps = { cartCount, isCartOpen, isCartReady, openCart };

  if (confirmation.status === "loading") {
    return (
      <CheckoutFrame {...frameProps}>
        <section
          aria-live="polite"
          className="mx-auto flex min-h-[55vh] max-w-4xl items-center justify-center px-6 py-20 text-center"
        >
          <p className="text-sm text-[#6B625A]">
            Loading your order confirmation…
          </p>
        </section>
      </CheckoutFrame>
    );
  }

  if (confirmation.status === "unavailable") {
    return (
      <CheckoutFrame {...frameProps}>
        <section className="mx-auto flex min-h-[55vh] max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
          <p className="mb-4 text-[10px] tracking-[0.25em] text-[#6B5A49]">
            ORDER CONFIRMATION
          </p>
          <h1 className="font-serif text-4xl md:text-5xl">
            No completed demo order found.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-[#6B625A]">
            {confirmation.message}
          </p>
          <Link
            href="/checkout"
            className="mt-8 border-b border-black pb-2 text-[10px] tracking-[0.2em]"
          >
            RETURN TO CHECKOUT
          </Link>
        </section>
      </CheckoutFrame>
    );
  }

  const { order } = confirmation;
  const orderDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(order.createdAt));

  return (
    <CheckoutFrame {...frameProps}>
      <section className="mx-auto max-w-4xl px-6 py-12 md:px-12 md:py-20 print:max-w-none print:px-0 print:py-0">
        <div className="border border-black/10 bg-white/55 px-6 py-9 md:px-12 md:py-14 print:border-0 print:bg-white print:px-0 print:py-0">
          <p className="text-[10px] tracking-[0.22em] text-[#6B5A49]">
            ATELIER / DEMONSTRATION ORDER
          </p>
          <h1 className="mt-5 font-serif text-4xl md:text-6xl">
            Thank you. Your demo order is confirmed.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#6B625A]">
            This is a demonstration only. No real order or payment has been
            processed.
          </p>

          <dl className="mt-9 grid gap-5 border-y border-black/10 py-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[9px] tracking-[0.18em] text-[#6B625A]">
                DEMO ORDER REFERENCE
              </dt>
              <dd className="mt-2 tracking-[0.08em]">{order.reference}</dd>
            </div>
            <div>
              <dt className="text-[9px] tracking-[0.18em] text-[#6B625A]">
                ORDER DATE
              </dt>
              <dd className="mt-2">
                <time dateTime={order.createdAt}>{orderDate}</time>
              </dd>
            </div>
          </dl>

          <div className="mt-9">
            <h2 className="font-serif text-2xl md:text-3xl">
              Order summary
            </h2>
            <div className="mt-5 divide-y divide-black/10 border-y border-black/10">
              {order.items.map((item, index) => {
                const product = products.find(
                  (candidate) => candidate.id === item.id
                );
                if (!product) return null;

                return (
                  <article
                    key={`${item.id}:${item.size ?? ""}:${index}`}
                    className="flex items-start justify-between gap-4 py-5"
                  >
                    <div className="min-w-0">
                      <p className="text-[9px] tracking-[0.16em] text-[#6B5A49]">
                        {product.category}
                      </p>
                      <h3 className="mt-2 text-sm">{product.name}</h3>
                      {item.size && (
                        <p className="mt-1 text-xs text-[#6B625A]">
                          Size {item.size}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-[#6B625A]">
                        Quantity {item.quantity} · {formatPrice(product.price)}{" "}
                        each
                      </p>
                    </div>
                    <p className="whitespace-nowrap text-sm">
                      {formatPrice(product.price * item.quantity)}
                    </p>
                  </article>
                );
              })}
            </div>

            <dl className="space-y-4 py-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B625A]">Subtotal</dt>
                <dd>{formatPrice(order.subtotalCents / 100)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B625A]">
                  Shipping · {shippingDescription(order.shipping)}
                </dt>
                <dd>{formatPrice(order.shippingCostCents / 100)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-black/10 pt-4 font-medium">
                <dt>Order total</dt>
                <dd className="font-serif text-xl">
                  {formatPrice(order.totalCents / 100)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row print:hidden">
            <Link
              href="/#collection"
              className="inline-flex min-h-12 items-center justify-center bg-[#252525] px-6 py-4 text-center text-[10px] tracking-[0.2em] text-white transition hover:bg-[#6B5A49]"
            >
              CONTINUE SHOPPING
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-12 items-center justify-center border border-black/20 px-6 py-4 text-[10px] tracking-[0.2em] transition hover:bg-black/5"
            >
              PRINT ORDER SUMMARY
            </button>
          </div>
        </div>
      </section>
    </CheckoutFrame>
  );
}
