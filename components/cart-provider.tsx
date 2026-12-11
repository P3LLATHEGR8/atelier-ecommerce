"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { formatPrice, products } from "@/lib/products";

export type CartItem = {
  id: number;
  quantity: number;
  size?: string;
};

type CartContextValue = {
  cartItems: CartItem[];
  cartCount: number;
  subtotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (productId: number, quantity?: number, size?: string) => void;
  updateQuantity: (key: string, change: number) => void;
  removeFromCart: (key: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function cartItemKey(item: CartItem) {
  return `${item.id}:${item.size ?? ""}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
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

  useEffect(() => {
    if (!isCartOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsCartOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isCartOpen]);

  const addToCart = (productId: number, quantity = 1, size?: string) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) =>
          item.id === productId &&
          (item.size ?? "") === (size ?? "")
      );

      if (existingItem) {
        return currentItems.map((item) =>
          cartItemKey(item) === cartItemKey(existingItem)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...currentItems, { id: productId, quantity, size }];
    });
  };

  const updateQuantity = (key: string, change: number) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          cartItemKey(item) === key
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (key: string) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => cartItemKey(item) !== key)
    );
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
      }}
    >
      {children}
      <CartDrawer />
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}

function CartDrawer() {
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-heading"
        className="absolute right-0 top-0 flex h-full w-full max-w-[430px] flex-col bg-[#F6F3EE] shadow-2xl animate-[cart-in_280ms_ease-out]"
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
            <p className="mb-4 text-[10px] tracking-[0.25em] text-[#8C7967]">
              YOUR SELECTION
            </p>
            <h3 className="font-serif text-4xl">Your bag is empty.</h3>
            <p className="mt-4 max-w-xs text-sm leading-7 text-[#77716B]">
              Explore considered pieces designed for effortless everyday style.
            </p>
            <button
              type="button"
              onClick={closeCart}
              className="mt-8 border-b border-black pb-2 text-[10px] tracking-[0.2em]"
            >
              CONTINUE SHOPPING
            </button>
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
                    <img
                      src={product.images[0]}
                      alt=""
                      className="h-32 w-24 flex-none object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="text-[9px] tracking-[0.2em] text-[#8C7967]">
                        {product.category}
                      </p>
                      <h3 className="mt-2 text-sm">{product.name}</h3>
                      {item.size && (
                        <p className="mt-1 text-xs text-[#77716B]">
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
              <button
                type="button"
                disabled
                className="mt-5 w-full bg-[#252525] py-4 text-[10px] tracking-[0.2em] text-white opacity-45"
              >
                CHECKOUT
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
