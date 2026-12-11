"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, products } from "@/lib/products";

const CART_STORAGE_KEY = "atelier-cart";

export type CartItem = {
  id: number;
  quantity: number;
  size?: string;
};

type CartContextValue = {
  cartItems: CartItem[];
  cartCount: number;
  subtotal: number;
  isCartReady: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  clearCart: () => void;
  addToCart: (productId: number, quantity?: number, size?: string) => void;
  updateQuantity: (key: string, change: number) => void;
  removeFromCart: (key: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function cartItemKey(item: CartItem) {
  return `${item.id}:${item.size ?? ""}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;

  const product = products.find((candidate) => candidate.id === value.id);
  if (
    !product ||
    typeof value.quantity !== "number" ||
    !Number.isSafeInteger(value.quantity) ||
    value.quantity <= 0
  ) {
    return false;
  }

  if (value.size === undefined) return true;
  return (
    typeof value.size === "string" &&
    product.sizes?.includes(value.size) === true
  );
}

function getCartCount(items: CartItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

function getCartSubtotalCents(items: CartItem[]) {
  return items.reduce((total, item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    return total + (product?.price ?? 0) * 100 * item.quantity;
  }, 0);
}

function restoreCartItems(): CartItem[] {
  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(CART_STORAGE_KEY);
  } catch (error) {
    console.error("Unable to read the saved ATELIER cart.", error);
    return [];
  }

  if (serialized === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch (error) {
    console.error("The saved ATELIER cart is malformed.", error);
    return [];
  }

  if (!Array.isArray(parsed)) {
    console.warn("The saved ATELIER cart is not a list; starting with an empty cart.");
    return [];
  }

  const restoredItems: CartItem[] = [];
  let invalidItemCount = 0;
  let restoredCount = 0;
  let restoredSubtotalCents = 0;

  for (const candidate of parsed) {
    if (!isValidCartItem(candidate)) {
      invalidItemCount += 1;
      continue;
    }

    const product = products.find((item) => item.id === candidate.id);
    if (!product) {
      invalidItemCount += 1;
      continue;
    }

    const nextCount = restoredCount + candidate.quantity;
    const nextSubtotalCents =
      restoredSubtotalCents + product.price * 100 * candidate.quantity;
    if (
      !Number.isSafeInteger(nextCount) ||
      !Number.isSafeInteger(nextSubtotalCents)
    ) {
      invalidItemCount += 1;
      continue;
    }

    const existingIndex = restoredItems.findIndex(
      (item) => cartItemKey(item) === cartItemKey(candidate)
    );
    if (existingIndex === -1) {
      restoredItems.push(candidate);
    } else {
      const combinedQuantity =
        restoredItems[existingIndex].quantity + candidate.quantity;
      if (!Number.isSafeInteger(combinedQuantity)) {
        invalidItemCount += 1;
        continue;
      }

      restoredItems[existingIndex] = {
        ...restoredItems[existingIndex],
        quantity: combinedQuantity,
      };
    }

    restoredCount = nextCount;
    restoredSubtotalCents = nextSubtotalCents;
  }

  if (invalidItemCount > 0) {
    console.warn(
      `Discarded ${invalidItemCount} invalid item${invalidItemCount === 1 ? "" : "s"} from the saved ATELIER cart.`
    );
  }

  return restoredItems;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [hasRestoredCart, setHasRestoredCart] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const drawerRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const wasCartOpenRef = useRef(false);

  useEffect(() => {
    // Restore browser-only state after the server and client have rendered the same initial cart.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCartItems(restoreCartItems());
    setHasRestoredCart(true);
  }, []);

  useEffect(() => {
    if (!hasRestoredCart) return;

    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Unable to save the ATELIER cart.", error);
    }
  }, [cartItems, hasRestoredCart]);

  const cartCount = useMemo(
    () => getCartCount(cartItems),
    [cartItems]
  );

  const subtotal = useMemo(
    () =>
      cartItems.reduce((total, item) => {
        const product = products.find((candidate) => candidate.id === item.id);
        return total + (product?.price ?? 0) * item.quantity;
      }, 0),
    [cartItems]
  );

  const addToCart = (productId: number, quantity = 1, size?: string) => {
    const product = products.find((candidate) => candidate.id === productId);
    if (!product) throw new RangeError(`Unknown product ID: ${productId}`);
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new RangeError("Cart quantity must be a positive safe integer.");
    }
    if (
      size !== undefined &&
      (typeof size !== "string" || product.sizes?.includes(size) !== true)
    ) {
      throw new RangeError(`Invalid size for product ID: ${productId}`);
    }

    setCartItems((currentItems) => {
      const nextCount = getCartCount(currentItems) + quantity;
      const nextSubtotalCents =
        getCartSubtotalCents(currentItems) +
        (product.price * 100) * quantity;
      if (
        !Number.isSafeInteger(nextCount) ||
        !Number.isSafeInteger(nextSubtotalCents)
      ) {
        throw new RangeError("Cart totals exceed the safe integer limit.");
      }

      const existingItem = currentItems.find(
        (item) =>
          item.id === productId &&
          (item.size ?? "") === (size ?? "")
      );

      if (existingItem) {
        const combinedQuantity = existingItem.quantity + quantity;
        if (!Number.isSafeInteger(combinedQuantity)) {
          throw new RangeError("Combined cart quantity exceeds the safe integer limit.");
        }

        return currentItems.map((item) =>
          cartItemKey(item) === cartItemKey(existingItem)
            ? { ...item, quantity: combinedQuantity }
            : item
        );
      }

      return [...currentItems, { id: productId, quantity, size }];
    });
  };

  const updateQuantity = (key: string, change: number) => {
    if (!Number.isSafeInteger(change)) {
      throw new RangeError("Cart quantity change must be a safe integer.");
    }

    setCartItems((currentItems) => {
      const updatedItems = currentItems
        .map((item) => {
          if (cartItemKey(item) !== key) return item;
          const quantity = item.quantity + change;
          if (quantity > 0 && !Number.isSafeInteger(quantity)) {
            throw new RangeError(
              "Cart quantity exceeds the safe integer limit."
            );
          }
          return { ...item, quantity };
        })
        .filter((item) => item.quantity > 0);
      if (
        !Number.isSafeInteger(getCartCount(updatedItems)) ||
        !Number.isSafeInteger(getCartSubtotalCents(updatedItems))
      ) {
        throw new RangeError("Cart totals exceed the safe integer limit.");
      }
      return updatedItems;
    });
  };

  const removeFromCart = (key: string) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => cartItemKey(item) !== key)
    );
  };

  const clearCart = () => setCartItems([]);
  const openCart = () => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setIsCartOpen(true);
  };
  const closeCart = () => setIsCartOpen(false);

  useEffect(() => {
    if (!isCartOpen) {
      if (wasCartOpenRef.current) {
        wasCartOpenRef.current = false;
        if (triggerRef.current?.isConnected) triggerRef.current.focus();
      }
      return;
    }

    wasCartOpenRef.current = true;
    const drawer = drawerRef.current;
    const getFocusableElements = () =>
      drawer?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
    const focusableElements = getFocusableElements();
    focusableElements?.item(0)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsCartOpen(false);
        return;
      }

      if (event.key !== "Tab") return;
      const currentElements = getFocusableElements();
      if (!currentElements?.length) {
        event.preventDefault();
        return;
      }

      const firstElement = currentElements.item(0);
      const lastElement = currentElements.item(currentElements.length - 1);
      const activeElement = document.activeElement;
      if (!drawer?.contains(activeElement)) {
        event.preventDefault();
        (event.shiftKey ? lastElement : firstElement).focus();
      } else if (event.shiftKey && activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        isCartReady: hasRestoredCart,
        isCartOpen,
        openCart,
        closeCart,
        clearCart,
        addToCart,
        updateQuantity,
        removeFromCart,
      }}
    >
      {children}
      <CartDrawer drawerRef={drawerRef} />
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}

function CartDrawer({
  drawerRef,
}: {
  drawerRef: RefObject<HTMLElement | null>;
}) {
  const {
    cartItems,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      <button
        type="button"
        aria-label="Close shopping bag"
        onClick={closeCart}
        className="absolute inset-0 h-full w-full cursor-default bg-black/35 backdrop-blur-[2px]"
      />

      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-heading"
        className="absolute right-0 top-0 flex h-full w-full max-w-[430px] flex-col bg-[#F6F3EE] text-[#252525] shadow-2xl animate-[cart-in_280ms_ease-out]"
      >
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-6 md:px-8">
          <h2 id="cart-heading" className="font-serif text-3xl">
            Your bag
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 text-xl transition hover:bg-[#252525] hover:text-white"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="mb-4 text-[10px] tracking-[0.25em] text-[#6B5A49]">
              YOUR SELECTION
            </p>
            <h3 className="font-serif text-4xl">Your bag is empty.</h3>
            <p className="mt-4 max-w-xs text-sm leading-7 text-[#6B625A]">
              Explore considered pieces designed for effortless everyday style.
            </p>
            <Link
              href="/#collection"
              onClick={closeCart}
              className="mt-8 border-b border-black pb-2 text-[10px] tracking-[0.2em]"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-2 md:px-8">
              {cartItems.map((item) => {
                const product = products.find(
                  (candidate) => candidate.id === item.id
                );
                if (!product) return null;
                const key = cartItemKey(item);

                return (
                  <article
                    key={key}
                    className="flex gap-4 border-b border-black/10 py-6"
                  >
                    <Image
                      src={product.images[0]}
                      alt=""
                      width={96}
                      height={128}
                      sizes="96px"
                      className="h-32 w-24 flex-none object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="text-[9px] tracking-[0.2em] text-[#6B5A49]">
                        {product.category}
                      </p>
                      <h3 className="mt-2 text-sm">{product.name}</h3>
                      {item.size && (
                        <p className="mt-1 text-xs text-[#6B625A]">
                          Size {item.size}
                        </p>
                      )}
                      <p className="mt-2 text-xs">
                        {formatPrice(product.price)}
                      </p>

                      <div className="mt-auto flex items-end justify-between gap-3">
                        <div className="flex h-9 items-center border border-black/15">
                          <button
                            type="button"
                            onClick={() => updateQuantity(key, -1)}
                            aria-label={`Decrease ${product.name} quantity`}
                            className="h-full w-9 text-lg transition hover:bg-[#E9E4DC]"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-xs" aria-live="polite">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(key, 1)}
                            aria-label={`Increase ${product.name} quantity`}
                            className="h-full w-9 text-lg transition hover:bg-[#E9E4DC]"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(key)}
                          aria-label={`Remove ${product.name} from bag`}
                          className="border-b border-black/40 pb-1 text-[9px] tracking-[0.15em]"
                        >
                          REMOVE
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="border-t border-black/10 bg-[#F6F3EE] px-6 py-6 md:px-8">
              <div className="flex items-center justify-between">
                <p className="text-[10px] tracking-[0.2em]">SUBTOTAL</p>
                <p className="font-serif text-xl">{formatPrice(subtotal)}</p>
              </div>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-5 block w-full bg-[#252525] py-4 text-center text-[10px] tracking-[0.2em] text-white transition hover:bg-[#6B5A49]"
              >
                CHECKOUT
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
