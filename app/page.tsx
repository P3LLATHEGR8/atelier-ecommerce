import type { Metadata } from "next";
import Image from "next/image";
import CollectionExperience from "./collection-experience";
import NewsletterForm from "./newsletter-form";
import SiteHeader from "@/components/site-header";

const siteDescription =
  "Thoughtfully selected pieces, timeless silhouettes, and a wardrobe built around the art of simplicity.";

export const metadata: Metadata = {
  title: {
    default: "ATELIER | Considered Fashion",
    template: "%s | ATELIER",
  },
  description: siteDescription,
  openGraph: {
    type: "website",
    siteName: "ATELIER",
    title: "ATELIER | Considered Fashion",
    description: siteDescription,
    images: [
      {
        url: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=2000&q=90",
        alt: "Editorial fashion collection",
      },
    ],
  },
};

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F6F3EE] text-[#252525]">
      <div className="bg-[#252525] px-4 py-3 text-center text-[10px] tracking-[0.2em] text-white">
        COMPLIMENTARY SHIPPING ON ORDERS OVER $200
      </div>

      <SiteHeader logoHref="/#home" showSearch />

      <section
        id="home"
        className="relative flex min-h-[620px] items-center overflow-hidden bg-[#D9D0C4] md:min-h-[720px]"
      >
        <Image
          src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=2000&q=90"
          alt="Editorial fashion collection"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/55"
        />

        <div className="relative z-10 max-w-2xl px-8 py-24 text-white md:px-20">
          <p className="mb-6 text-[11px] tracking-[0.3em]">
            THE ART OF EVERYDAY DRESSING
          </p>
          <h1 className="font-serif text-6xl leading-[1.05] md:text-8xl">
            Less, but
            <br />
            better.
          </h1>
          <p className="mt-7 max-w-sm text-sm leading-7 text-white">
            Thoughtfully selected pieces. Timeless silhouettes. A wardrobe
            built around the art of simplicity.
          </p>
          <a
            href="#collection"
            className="mt-9 inline-block border border-white px-9 py-4 text-[10px] tracking-[0.2em] transition hover:bg-white hover:text-black"
          >
            EXPLORE THE COLLECTION
          </a>
        </div>
      </section>

      <section className="px-6 py-24 text-center md:px-20 md:py-32">
        <p className="mb-5 text-[10px] tracking-[0.3em] text-[#6B5A49]">
          A DIFFERENT APPROACH
        </p>
        <h2 className="mx-auto max-w-3xl font-serif text-4xl leading-tight md:text-6xl">
          Designed for those who find beauty in simplicity.
        </h2>
        <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-[#6B625A]">
          ATELIER is a contemporary fashion destination celebrating considered
          design, quality craftsmanship and effortless personal expression.
        </p>
      </section>

      <CollectionExperience />

      <section id="about" className="grid bg-[#E9E4DC] md:grid-cols-2">
        <div className="flex min-h-[400px] flex-col justify-center px-8 py-20 md:px-20">
          <p className="mb-5 text-[10px] tracking-[0.25em] text-[#6B5A49]">
            OUR PHILOSOPHY
          </p>
          <h2 className="font-serif text-5xl leading-tight">
            Timeless is
            <br />
            always in style.
          </h2>
          <p className="mt-7 max-w-md text-sm leading-8 text-[#6B625A]">
            We believe great style is not about having more. It is about
            choosing better. Every detail matters, every piece has a purpose.
          </p>
          <a
            href="#collection"
            className="mt-9 w-fit border-b border-black pb-2 text-[10px] tracking-widest"
          >
            DISCOVER OUR WORLD
          </a>
        </div>
        <div className="relative min-h-[400px]">
          <Image
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=85"
            alt="Contemporary fashion and personal style"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section
        id="newsletter"
        className="px-6 py-28 text-center md:py-36"
      >
        <p className="mb-5 text-[10px] tracking-[0.25em] text-[#6B5A49]">
          STAY IN THE KNOW
        </p>
        <h2 className="font-serif text-4xl md:text-5xl">
          A little more ATELIER.
        </h2>
        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#6B625A]">
          Discover new arrivals, thoughtful edits and stories from our world.
        </p>
        <NewsletterForm />
      </section>

      <footer className="flex flex-col items-center justify-between gap-6 border-t border-black/10 px-8 py-10 text-center md:flex-row md:px-12">
        <a href="#home" className="font-serif text-2xl tracking-[0.2em]">
          ATELIER
        </a>
        <p className="text-[10px] tracking-widest text-[#6B625A]">
          © 2026 ATELIER. A PORTFOLIO DEMONSTRATION PROJECT.
        </p>
        <a href="#home" className="text-[10px] tracking-widest">
          BACK TO TOP ↑
        </a>
      </footer>
    </main>
  );
}
