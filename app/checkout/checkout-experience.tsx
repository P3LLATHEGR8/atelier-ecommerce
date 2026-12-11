"use client";

import {
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  cartItemKey,
  useCart,
  type CartItem,
} from "@/components/cart-provider";
import { formatPrice, products } from "@/lib/products";

const FREE_SHIPPING_THRESHOLD = 200;
const SHIPPING_RATES = {
  standard: 8,
  express: 18,
} as const;

type CheckoutDetails = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  region: string;
  postalCode: string;
};

type CheckoutField = keyof CheckoutDetails;
type ShippingChoice = keyof typeof SHIPPING_RATES | "";
type CheckoutErrors = Partial<Record<CheckoutField, string>> & {
  shipping?: string;
};

type SummaryLine = {
  key: string;
  name: string;
  image: string;
  quantity: number;
  size?: string;
  unitPrice: number;
};

type DemoOrder = {
  reference: string;
  items: SummaryLine[];
  subtotal: number;
  shippingLabel: string;
  shippingCost: number;
  total: number;
};

const INITIAL_DETAILS: CheckoutDetails = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  country: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  region: "",
  postalCode: "",
};

const REQUIRED_FIELDS: { field: CheckoutField; label: string }[] = [
  { field: "firstName", label: "your first name" },
  { field: "lastName", label: "your last name" },
  { field: "email", label: "your email address" },
  { field: "phone", label: "your phone number" },
  { field: "country", label: "your country or region" },
  { field: "addressLine1", label: "your street address" },
  { field: "city", label: "your city" },
  { field: "region", label: "your state or region" },
  { field: "postalCode", label: "your postal code" },
];

function validateDetails(
  details: CheckoutDetails,
  requiresShippingChoice: boolean,
  shippingChoice: ShippingChoice
): CheckoutErrors {
  const errors: CheckoutErrors = {};

  for (const { field, label } of REQUIRED_FIELDS) {
    if (!details[field].trim()) {
      errors[field] = `Please enter ${label}.`;
    }
  }

  if (
    details.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())
  ) {
    errors.email = "Please enter a valid email address.";
  }

  if (requiresShippingChoice && !shippingChoice) {
    errors.shipping = "Please select a delivery option.";
  }

  return errors;
}

function TextField({
  id,
  field,
  label,
  value,
  error,
  autoComplete,
  onChange,
  type = "text",
  required = true,
}: {
  id: string;
  field: CheckoutField;
  label: string;
  value: string;
  error?: string;
  autoComplete: string;
  onChange: (field: CheckoutField, value: string) => void;
  type?: "text" | "email" | "tel";
  required?: boolean;
}) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-baseline justify-between gap-3 text-xs"
      >
        <span>{label}</span>
        {required ? (
          <span aria-hidden="true" className="text-[#8C7967]">
            *
          </span>
        ) : (
          <span className="text-[9px] tracking-[0.12em] text-[#77716B]">
            OPTIONAL
          </span>
        )}
      </label>
      <input
        id={id}
        name={field}
        type={type}
        value={value}
        autoComplete={autoComplete}
        required={required}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(field, event.currentTarget.value)}
        className="mt-2 w-full border border-black/15 bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-[#8C7967]/70 focus:border-[#8C7967] focus:ring-1 focus:ring-[#8C7967]"
      />
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-xs text-[#8C7967]">
          {error}
        </p>
      )}
    </div>
  );
}

function CheckoutFrame({
  children,
  cartCount,
  openCart,
}: {
  children: ReactNode;
  cartCount: number;
  openCart: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#F6F3EE] text-[#252525]">
      <div className="bg-[#252525] px-4 py-3 text-center text-[10px] tracking-[0.2em] text-white">
        COMPLIMENTARY SHIPPING ON ORDERS OVER $200
      </div>

      <header className="grid grid-cols-3 items-center border-b border-black/10 px-6 py-6 md:px-12">
        <Link
          href="/#collection"
          className="justify-self-start text-[9px] tracking-[0.14em] transition hover:text-[#8C7967] sm:text-[10px]"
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
          aria-label={`Open shopping bag with ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
          aria-haspopup="dialog"
          className="justify-self-end text-[9px] tracking-[0.12em] transition hover:text-[#8C7967] sm:text-[11px] sm:tracking-widest"
        >
          BAG ({cartCount})
        </button>
      </header>

      {children}

      <footer className="border-t border-black/10 px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row">
          <Link href="/" className="font-serif text-xl tracking-[0.2em]">
            ATELIER
          </Link>
          <p className="text-[9px] tracking-[0.12em] text-[#77716B]">
            DEMONSTRATION CHECKOUT — NO PAYMENT IS PROCESSED
          </p>
          <Link
            href="/#collection"
            className="text-[9px] tracking-[0.15em] transition hover:text-[#8C7967]"
          >
            BACK TO COLLECTION
          </Link>
        </div>
      </footer>
    </main>
  );
}

function OrderSummary({
  items,
  subtotal,
  shippingLabel,
  shippingCost,
  total,
}: {
  items: SummaryLine[];
  subtotal: number;
  shippingLabel: string;
  shippingCost: number | null;
  total: number | null;
}) {
  return (
    <aside className="self-start border border-black/10 bg-white/55 p-6 md:p-8 lg:sticky lg:top-8">
      <p className="text-[9px] tracking-[0.2em] text-[#8C7967]">
        YOUR SELECTION
      </p>
      <h2 className="mt-3 font-serif text-3xl">Order summary</h2>

      <div className="mt-6 divide-y divide-black/10 border-y border-black/10">
        {items.map((item) => (
          <article key={item.key} className="flex gap-4 py-5">
            <img
              src={item.image}
              alt={item.name}
              className="h-24 w-[72px] flex-none bg-[#E9E4DC] object-cover"
            />
            <div className="flex min-w-0 flex-1 justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm">{item.name}</h3>
                {item.size && (
                  <p className="mt-1 text-xs text-[#77716B]">
                    Size {item.size}
                  </p>
                )}
                <p className="mt-2 text-xs text-[#77716B]">
                  Qty {item.quantity} · {formatPrice(item.unitPrice)} each
                </p>
              </div>
              <p className="whitespace-nowrap text-xs">
                {formatPrice(item.unitPrice * item.quantity)}
              </p>
            </div>
          </article>
        ))}
      </div>

      <dl className="space-y-4 py-6 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-[#77716B]">Subtotal</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#77716B]">Shipping</dt>
          <dd className="text-right">
            {shippingCost === null ? shippingLabel : formatPrice(shippingCost)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-black/10 pt-4 font-medium">
          <dt>Order total</dt>
          <dd className="font-serif text-xl">
            {total === null ? "Select shipping" : formatPrice(total)}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] leading-6 text-[#77716B]">
        Shipping prices are demonstration rates only and must be confirmed
        before a real store launch. Taxes are not calculated in this demo.
      </p>
    </aside>
  );
}

function getSummaryLines(cartItems: CartItem[]): SummaryLine[] {
  return cartItems.flatMap((item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    if (!product) return [];

    return [
      {
        key: cartItemKey(item),
        name: product.name,
        image: product.images[0],
        quantity: item.quantity,
        size: item.size,
        unitPrice: product.price,
      },
    ];
  });
}

export default function CheckoutExperience() {
  const {
    cartItems,
    cartCount,
    subtotal,
    isCartReady,
    openCart,
    clearCart,
  } = useCart();
  const [details, setDetails] = useState<CheckoutDetails>(INITIAL_DETAILS);
  const [shippingChoice, setShippingChoice] = useState<ShippingChoice>("");
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [confirmation, setConfirmation] = useState<DemoOrder | null>(null);
  const submissionStarted = useRef(false);

  const summaryLines = getSummaryLines(cartItems);
  const isComplimentaryShipping = subtotal > FREE_SHIPPING_THRESHOLD;
  const selectedShippingCost = isComplimentaryShipping
    ? 0
    : shippingChoice
      ? SHIPPING_RATES[shippingChoice]
      : null;
  const total =
    selectedShippingCost === null ? null : subtotal + selectedShippingCost;
  const shippingLabel = isComplimentaryShipping
    ? "Complimentary shipping"
    : shippingChoice === "standard"
      ? "Standard demo delivery"
      : shippingChoice === "express"
        ? "Express demo delivery"
        : "Select a delivery option";

  const updateDetail = (field: CheckoutField, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionStarted.current) return;

    const nextErrors = validateDetails(
      details,
      !isComplimentaryShipping,
      shippingChoice
    );
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (
      !isCartReady ||
      cartItems.length === 0 ||
      selectedShippingCost === null ||
      total === null
    ) {
      return;
    }

    submissionStarted.current = true;
    const order: DemoOrder = {
      reference: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      items: summaryLines,
      subtotal,
      shippingLabel,
      shippingCost: selectedShippingCost,
      total,
    };

    setConfirmation(order);
    setDetails(INITIAL_DETAILS);
    clearCart();
  };

  const frameProps = { cartCount, openCart };

  if (!isCartReady) {
    return (
      <CheckoutFrame {...frameProps}>
        <section
          aria-live="polite"
          className="mx-auto flex min-h-[55vh] max-w-7xl items-center justify-center px-6 py-20 text-center"
        >
          <p className="text-sm text-[#77716B]">Restoring your shopping bag…</p>
        </section>
      </CheckoutFrame>
    );
  }

  if (confirmation) {
    return (
      <CheckoutFrame {...frameProps}>
        <section className="mx-auto max-w-4xl px-6 py-14 md:px-12 md:py-20">
          <div className="border border-black/10 bg-white/55 px-6 py-10 md:px-12 md:py-14">
            <p className="text-[10px] tracking-[0.22em] text-[#8C7967]">
              DEMONSTRATION ORDER {confirmation.reference}
            </p>
            <h1 className="mt-5 font-serif text-4xl md:text-6xl">
              Your demo order is confirmed.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#77716B]">
              This is a front-end demonstration only. No actual purchase was
              made and no payment has been received.
            </p>

            <div className="mt-10">
              <OrderSummary
                items={confirmation.items}
                subtotal={confirmation.subtotal}
                shippingLabel={confirmation.shippingLabel}
                shippingCost={confirmation.shippingCost}
                total={confirmation.total}
              />
            </div>

            <Link
              href="/"
              className="mt-10 inline-flex w-full items-center justify-center bg-[#252525] px-6 py-4 text-center text-[10px] tracking-[0.2em] text-white transition hover:bg-[#8C7967] sm:w-auto"
            >
              RETURN TO THE STOREFRONT
            </Link>
          </div>
        </section>
      </CheckoutFrame>
    );
  }

  if (cartItems.length === 0 || summaryLines.length === 0) {
    return (
      <CheckoutFrame {...frameProps}>
        <section className="mx-auto flex min-h-[55vh] max-w-7xl flex-col items-center justify-center px-6 py-20 text-center">
          <p className="mb-4 text-[10px] tracking-[0.25em] text-[#8C7967]">
            YOUR SELECTION
          </p>
          <h1 className="font-serif text-4xl md:text-5xl">
            Your bag is empty.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-[#77716B]">
            Add a considered piece to your bag before starting checkout.
          </p>
          <Link
            href="/#collection"
            className="mt-8 border-b border-black pb-2 text-[10px] tracking-[0.2em]"
          >
            RETURN TO THE COLLECTION
          </Link>
        </section>
      </CheckoutFrame>
    );
  }

  return (
    <CheckoutFrame {...frameProps}>
      <div className="mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-16">
        <div className="mb-10 border-b border-black/10 pb-8 md:mb-12">
          <p className="text-[10px] tracking-[0.22em] text-[#8C7967]">
            ATELIER / CHECKOUT
          </p>
          <h1 className="mt-4 font-serif text-4xl md:text-6xl">
            Complete your order.
          </h1>
          <p className="mt-4 text-sm leading-7 text-[#77716B]">
            Demonstration checkout only. Your information stays in this page
            and no payment is processed.
          </p>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)] lg:gap-16">
          <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-10"
            aria-label="Checkout information"
          >
            <section
              aria-labelledby="customer-heading"
              className="border-b border-black/10 pb-10"
            >
              <h2
                id="customer-heading"
                className="font-serif text-2xl md:text-3xl"
              >
                Customer information
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <TextField
                  id="first-name"
                  field="firstName"
                  label="First name"
                  value={details.firstName}
                  error={errors.firstName}
                  autoComplete="given-name"
                  onChange={updateDetail}
                />
                <TextField
                  id="last-name"
                  field="lastName"
                  label="Last name"
                  value={details.lastName}
                  error={errors.lastName}
                  autoComplete="family-name"
                  onChange={updateDetail}
                />
                <TextField
                  id="email"
                  field="email"
                  label="Email address"
                  type="email"
                  value={details.email}
                  error={errors.email}
                  autoComplete="email"
                  onChange={updateDetail}
                />
                <TextField
                  id="phone"
                  field="phone"
                  label="Phone number"
                  type="tel"
                  value={details.phone}
                  error={errors.phone}
                  autoComplete="tel"
                  onChange={updateDetail}
                />
              </div>
            </section>

            <section
              aria-labelledby="delivery-heading"
              className="border-b border-black/10 pb-10"
            >
              <h2
                id="delivery-heading"
                className="font-serif text-2xl md:text-3xl"
              >
                Delivery address
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <TextField
                  id="country"
                  field="country"
                  label="Country / region"
                  value={details.country}
                  error={errors.country}
                  autoComplete="country-name"
                  onChange={updateDetail}
                />
                <TextField
                  id="address-line-1"
                  field="addressLine1"
                  label="Street address"
                  value={details.addressLine1}
                  error={errors.addressLine1}
                  autoComplete="address-line1"
                  onChange={updateDetail}
                />
                <div className="sm:col-span-2">
                  <TextField
                    id="address-line-2"
                    field="addressLine2"
                    label="Apartment, suite or unit"
                    value={details.addressLine2}
                    autoComplete="address-line2"
                    onChange={updateDetail}
                    required={false}
                  />
                </div>
                <TextField
                  id="city"
                  field="city"
                  label="City"
                  value={details.city}
                  error={errors.city}
                  autoComplete="address-level2"
                  onChange={updateDetail}
                />
                <TextField
                  id="region"
                  field="region"
                  label="State / region"
                  value={details.region}
                  error={errors.region}
                  autoComplete="address-level1"
                  onChange={updateDetail}
                />
                <TextField
                  id="postal-code"
                  field="postalCode"
                  label="Postal code"
                  value={details.postalCode}
                  error={errors.postalCode}
                  autoComplete="postal-code"
                  onChange={updateDetail}
                />
              </div>
            </section>

            <section aria-labelledby="shipping-heading">
              <h2
                id="shipping-heading"
                className="font-serif text-2xl md:text-3xl"
              >
                Shipping
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#77716B]">
                Complimentary standard shipping applies to merchandise
                subtotals over $200.
              </p>

              {isComplimentaryShipping ? (
                <div className="mt-5 border border-black/15 bg-white/55 p-5">
                  <p className="text-sm">Complimentary standard shipping</p>
                  <p className="mt-2 text-xs leading-6 text-[#77716B]">
                    Your order qualifies for complimentary shipping.
                  </p>
                </div>
              ) : (
                <fieldset
                  aria-describedby="shipping-demo-note"
                  aria-invalid={Boolean(errors.shipping)}
                  className="mt-5 space-y-3"
                >
                  <legend className="mb-3 text-xs">
                    Choose a delivery option
                  </legend>
                  <label className="flex cursor-pointer items-start gap-4 border border-black/15 bg-white/35 p-4 transition has-[:checked]:border-[#252525] has-[:checked]:bg-white">
                    <input
                      type="radio"
                      name="shipping"
                      value="standard"
                      checked={shippingChoice === "standard"}
                      required
                      onChange={() => {
                        setShippingChoice("standard");
                        setErrors((current) => ({
                          ...current,
                          shipping: undefined,
                        }));
                      }}
                      className="mt-1 accent-[#252525]"
                    />
                    <span className="flex flex-1 flex-wrap justify-between gap-2 text-sm">
                      <span>
                        Standard demo delivery
                        <span className="mt-1 block text-xs text-[#77716B]">
                          Illustrative 3–5 business days
                        </span>
                      </span>
                      <span>{formatPrice(SHIPPING_RATES.standard)}</span>
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-4 border border-black/15 bg-white/35 p-4 transition has-[:checked]:border-[#252525] has-[:checked]:bg-white">
                    <input
                      type="radio"
                      name="shipping"
                      value="express"
                      checked={shippingChoice === "express"}
                      required
                      onChange={() => {
                        setShippingChoice("express");
                        setErrors((current) => ({
                          ...current,
                          shipping: undefined,
                        }));
                      }}
                      className="mt-1 accent-[#252525]"
                    />
                    <span className="flex flex-1 flex-wrap justify-between gap-2 text-sm">
                      <span>
                        Express demo delivery
                        <span className="mt-1 block text-xs text-[#77716B]">
                          Illustrative 1–2 business days
                        </span>
                      </span>
                      <span>{formatPrice(SHIPPING_RATES.express)}</span>
                    </span>
                  </label>
                  {errors.shipping && (
                    <p role="alert" className="text-xs text-[#8C7967]">
                      {errors.shipping}
                    </p>
                  )}
                  <p
                    id="shipping-demo-note"
                    className="pt-1 text-xs leading-6 text-[#77716B]"
                  >
                    These are demonstration rates, not live shipping quotes.
                    Rates and delivery estimates must be confirmed before a
                    real store launch.
                  </p>
                </fieldset>
              )}
            </section>

            <div className="border-t border-black/10 pt-8">
              <button
                type="submit"
                disabled={!cartItems.length}
                className="w-full bg-[#252525] px-6 py-4 text-[10px] tracking-[0.2em] text-white transition hover:bg-[#8C7967] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto sm:min-w-64"
              >
                PLACE DEMO ORDER
              </button>
              <p className="mt-4 text-xs leading-6 text-[#77716B]">
                This action creates a local demonstration confirmation only. No
                order is sent and no payment is taken.
              </p>
            </div>
          </form>

          <OrderSummary
            items={summaryLines}
            subtotal={subtotal}
            shippingLabel={shippingLabel}
            shippingCost={selectedShippingCost}
            total={total}
          />
        </div>
      </div>
    </CheckoutFrame>
  );
}
