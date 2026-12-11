"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { formatPrice, products, type Product } from "@/lib/products";

export default function ProductDetail({ product }: { product: Product }) {
  const {
    cartCount,
    isCartOpen,
    isCartReady,
    openCart,
    addToCart,
  } = useCart();
  const [selectedImage, setSelectedImage] = useState(product.images[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0]);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState("");

  const relatedProducts = products
    .filter((candidate) => candidate.id !== product.id)
    .slice(0, 3);

  const handleAddToBag = () => {
    addToCart(product.id, quantity, selectedSize);
    setFeedback(
      `${quantity} ${quantity === 1 ? "item" : "items"} added to your bag`
    );
  };

  return (
    <main className="min-h-screen bg-[#F6F3EE] text-[#252525]">
      <div className="bg-[#252525] px-4 py-3 text-center text-[10px] tracking-[0.2em] text-white">
        COMPLIMENTARY SHIPPING ON ORDERS OVER $200
      </div>

      <header className="flex items-center justify-between border-b border-black/10 px-6 py-6 md:px-12">
        <nav className="hidden gap-8 text-[11px] tracking-[0.15em] md:flex">
          <Link href="/#collection">COLLECTION</Link>
          <Link href="/#about">OUR STORY</Link>
          <Link href="/#newsletter">CONTACT</Link>
        </nav>

        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 font-serif text-3xl tracking-[0.18em]"
        >
          ATELIER
        </Link>

        <button
          type="button"
          onClick={openCart}
          aria-label={`Open shopping bag with ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
          aria-haspopup="dialog"
          aria-expanded={isCartOpen}
          aria-busy={!isCartReady}
          disabled={!isCartReady}
          className="ml-auto text-[11px] tracking-widest transition hover:text-[#6B5A49]"
        >
          BAG ({cartCount})
        </button>
      </header>

      <div className="px-6 pt-6 md:px-12">
        <Link
          href="/#collection"
          className="text-[10px] tracking-[0.18em] text-[#6B625A] transition hover:text-black"
        >
          ← BACK TO COLLECTION
        </Link>
      </div>

      <section className="grid gap-10 px-6 py-10 md:px-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)] lg:gap-16 lg:py-16">
        <div
          className={
            product.images.length > 1
              ? "grid gap-4 sm:grid-cols-[88px_minmax(0,1fr)]"
              : "block"
          }
        >
          {product.images.length > 1 && (
            <div
              className="flex gap-3 overflow-x-auto sm:flex-col"
              role="group"
              aria-label="Product image thumbnails"
            >
              {product.images.map((image, index) => (
                <button
                  type="button"
                  key={image}
                  onClick={() => setSelectedImage(image)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={selectedImage === image}
                  className={`h-20 w-16 flex-none overflow-hidden border sm:w-full sm:h-24 ${
                    selectedImage === image
                      ? "border-black"
                      : "border-transparent"
                  } relative`}
                >
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 88px, 64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="relative aspect-[4/5] overflow-hidden bg-[#E9E4DC]">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col lg:pt-8">
          <p className="text-[10px] tracking-[0.25em] text-[#6B5A49]">
            {product.category}
          </p>
          <h1 className="mt-4 font-serif text-5xl leading-tight md:text-6xl">
            {product.name}
          </h1>
          <p className="mt-5 font-serif text-2xl">
            {formatPrice(product.price)}
          </p>

          {product.sizes && (
            <fieldset className="mt-10">
              <legend className="mb-4 flex w-full justify-between text-[10px] tracking-[0.18em]">
                <span>SELECT SIZE</span>
                {selectedSize && (
                  <span className="text-[#6B625A]" aria-live="polite">
                    {selectedSize} SELECTED
                  </span>
                )}
              </legend>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                    className={`h-12 border text-xs transition ${
                      selectedSize === size
                        ? "border-black bg-[#252525] text-white"
                        : "border-black/15 hover:border-black"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-8">
            <p className="mb-4 text-[10px] tracking-[0.18em]">QUANTITY</p>
            <div className="flex h-12 w-36 items-center justify-between border border-black/15">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                aria-label="Decrease quantity"
                className="h-full w-12 text-xl transition hover:bg-[#E9E4DC]"
              >
                −
              </button>
              <span className="text-sm" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((current) => current + 1)}
                aria-label="Increase quantity"
                className="h-full w-12 text-xl transition hover:bg-[#E9E4DC]"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToBag}
            disabled={!isCartReady}
            className="mt-8 w-full bg-[#252525] py-5 text-[10px] tracking-[0.2em] text-white transition hover:bg-[#6B5A49] disabled:cursor-wait disabled:opacity-70"
          >
            ADD TO BAG
          </button>
          <p
            className="mt-4 min-h-6 text-xs text-[#6B625A]"
            role="status"
            aria-live="polite"
          >
            {feedback}
          </p>
        </div>
      </section>

      <section className="border-t border-black/10 px-6 py-20 md:px-12 md:py-24">
        <p className="mb-3 text-[10px] tracking-[0.25em] text-[#6B5A49]">
          YOU MAY ALSO LIKE
        </p>
        <h2 className="font-serif text-4xl">Related pieces</h2>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {relatedProducts.map((related) => (
            <Link
              key={related.id}
              href={`/products/${related.slug}`}
              className="group"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#E9E4DC]">
                <Image
                  src={related.images[0]}
                  alt={related.name}
                  fill
                  sizes="(min-width: 768px) 33vw, 50vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <p className="mt-4 text-[9px] tracking-[0.2em] text-[#6B5A49]">
                {related.category}
              </p>
              <div className="mt-2 flex justify-between gap-2 text-xs">
                <h3>{related.name}</h3>
                <p>{formatPrice(related.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
