"use client";

import { useEffect, useMemo, useState } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  type: "Clothing" | "Accessories";
  price: number;
  image: string;
  label: string;
};

type CartItem = {
  id: number;
  quantity: number;
};

const products: Product[] = [
  {
    id: 1,
    name: "The Essential Overshirt",
    category: "CLOTHING",
    type: "Clothing",
    price: 125,
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85",
    label: "BESTSELLER",
  },
  {
    id: 2,
    name: "Relaxed Everyday Shirt",
    category: "CLOTHING",
    type: "Clothing",
    price: 89,
    image:
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&q=85",
    label: "NEW ARRIVAL",
  },
  {
    id: 3,
    name: "The Everyday Carryall",
    category: "ACCESSORIES",
    type: "Accessories",
    price: 145,
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&q=85",
    label: "EDITOR'S PICK",
  },
  {
    id: 4,
    name: "Essential Knitwear",
    category: "CLOTHING",
    type: "Clothing",
    price: 110,
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=85",
    label: "EVERYDAY ESSENTIAL",
  },
];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

type CartDrawerProps = {
  isOpen: boolean;
  cartItems: CartItem[];
  subtotal: number;
  onClose: () => void;
  onUpdateQuantity: (productId: number, change: number) => void;
  onRemove: (productId: number) => void;
};

function CartDrawer({
  isOpen,
  cartItems,
  subtotal,
  onClose,
  onUpdateQuantity,
  onRemove,
}: CartDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close shopping bag"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/35 backdrop-blur-[2px] transition-opacity"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-heading"
        className="absolute right-0 top-0 flex h-full w-full max-w-[430px] flex-col bg-[#F6F3EE] shadow-2xl animate-[cart-in_280ms_ease-out]"
      >
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-6 md:px-8">
          <h2
            id="cart-heading"
            className="font-serif text-3xl"
          >
            Your bag
          </h2>
          <button
            type="button"
            onClick={onClose}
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
              onClick={onClose}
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

                return (
                  <article
                    key={item.id}
                    className="flex gap-4 border-b border-black/10 py-6"
                  >
                    <img
                      src={product.image}
                      alt=""
                      className="h-32 w-24 flex-none object-cover"
                    />

                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="text-[9px] tracking-[0.2em] text-[#8C7967]">
                        {product.category}
                      </p>
                      <h3 className="mt-2 text-sm">{product.name}</h3>
                      <p className="mt-2 text-xs">
                        {formatPrice(product.price)}
                      </p>

                      <div className="mt-auto flex items-end justify-between gap-3">
                        <div
                          className="flex h-9 items-center border border-black/15"
                          aria-label={`Quantity for ${product.name}`}
                        >
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            aria-label={`Decrease ${product.name} quantity`}
                            className="h-full w-9 text-lg transition hover:bg-[#E9E4DC]"
                          >
                            −
                          </button>
                          <span
                            className="w-8 text-center text-xs"
                            aria-live="polite"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            aria-label={`Increase ${product.name} quantity`}
                            className="h-full w-9 text-lg transition hover:bg-[#E9E4DC]"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          aria-label={`Remove ${product.name} from bag`}
                          className="border-b border-black/40 pb-1 text-[9px] tracking-[0.15em] transition hover:border-black"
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


export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All");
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

  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter(
          (product) => product.type === activeCategory
        );

  const addToCart = (productId: number) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === productId);

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { id: productId, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, change: number) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: number) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId)
    );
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
          <button type="button" className="transition hover:text-[#8C7967]">
            SEARCH
          </button>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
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
  <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
    <div>
      <p className="mb-3 text-[10px] tracking-[0.25em] text-[#8C7967]">
        CURATED FOR YOU
      </p>

      <h2 className="font-serif text-4xl md:text-5xl">
        The collection
      </h2>
    </div>

    <div className="flex flex-wrap gap-5">
      {["All", "Clothing", "Accessories"].map((category) => (
        <button
          key={category}
          onClick={() => setActiveCategory(category)}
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

  <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
    {filteredProducts.map((product) => (
      <article key={product.id} className="group">
        <div className="relative aspect-[3/4] overflow-hidden bg-[#E9E4DC]">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />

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
            <h3 className="text-xs">{product.name}</h3>

            <p className="text-xs">
              ${product.price.toFixed(2)}
            </p>
          </div>
        </div>
      </article>
    ))}
  </div>

  {filteredProducts.length === 0 && (
    <p className="py-16 text-center text-sm text-[#77716B]">
      No products found in this collection.
    </p>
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

      <CartDrawer
        isOpen={isCartOpen}
        cartItems={cartItems}
        subtotal={subtotal}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
      />
    </main>
  );
}
