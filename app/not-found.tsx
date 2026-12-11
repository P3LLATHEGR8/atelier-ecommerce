import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The ATELIER page you are looking for is not available.",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F6F3EE] px-6 text-center text-[#252525]">
      <p className="text-[10px] tracking-[0.25em] text-[#6B5A49]">
        ATELIER
      </p>
      <h1 className="mt-5 font-serif text-5xl md:text-7xl">
        Page not found
      </h1>
      <p className="mt-5 max-w-md text-sm leading-7 text-[#6B625A]">
        The piece you are looking for is not available.
      </p>
      <Link
        href="/#collection"
        className="mt-8 border-b border-black pb-2 text-[10px] tracking-[0.2em]"
      >
        RETURN TO COLLECTION
      </Link>
    </main>
  );
}
