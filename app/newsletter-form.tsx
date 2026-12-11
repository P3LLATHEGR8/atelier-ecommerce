"use client";

import { useState, type FormEvent } from "react";

export default function NewsletterForm() {
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.currentTarget.reset();
    setMessage(
      "Newsletter sign-up is not connected in this demo. Your address was not sent."
    );
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-9 flex max-w-md border-b border-black"
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Your email address"
          className="min-w-0 flex-1 bg-transparent px-2 py-4 text-sm"
        />
        <button
          type="submit"
          className="px-4 text-[10px] tracking-widest"
        >
          SUBSCRIBE
        </button>
      </form>
      <p className="mt-3 min-h-5 text-xs text-[#6B625A]" role="status" aria-live="polite">
        {message}
      </p>
    </>
  );
}
