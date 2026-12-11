import { products } from "@/lib/products";

export const DEMO_ORDER_STORAGE_KEY = "atelier-demo-order";
export const DEMO_FREE_SHIPPING_THRESHOLD_CENTS = 20_000;
export const DEMO_SHIPPING_COST_CENTS = {
  standard: 800,
  express: 1800,
} as const;

export type DemoOrderShipping = "complimentary" | "standard" | "express";

export type DemoOrderItem = {
  id: number;
  quantity: number;
  size?: string;
};

export type DemoOrder = {
  reference: string;
  createdAt: string;
  items: DemoOrderItem[];
  shipping: DemoOrderShipping;
  subtotalCents: number;
  shippingCostCents: number;
  totalCents: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDemoOrderItem(value: unknown): value is DemoOrderItem {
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

  return (
    value.size === undefined ||
    (typeof value.size === "string" && product.sizes?.includes(value.size) === true)
  );
}

export function isDemoOrder(value: unknown): value is DemoOrder {
  if (
    !isRecord(value) ||
    typeof value.reference !== "string" ||
    !/^AT-[A-F0-9]{16}$/.test(value.reference) ||
    typeof value.createdAt !== "string" ||
    Number.isNaN(Date.parse(value.createdAt)) ||
    !Array.isArray(value.items) ||
    value.items.length === 0 ||
    !value.items.every(isDemoOrderItem) ||
    (value.shipping !== "complimentary" &&
      value.shipping !== "standard" &&
      value.shipping !== "express") ||
    typeof value.subtotalCents !== "number" ||
    !Number.isSafeInteger(value.subtotalCents) ||
    typeof value.shippingCostCents !== "number" ||
    !Number.isSafeInteger(value.shippingCostCents) ||
    typeof value.totalCents !== "number" ||
    !Number.isSafeInteger(value.totalCents)
  ) {
    return false;
  }

  const subtotalCents = value.items.reduce((subtotal, item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    return subtotal + (product?.price ?? 0) * 100 * item.quantity;
  }, 0);

  if (!Number.isSafeInteger(subtotalCents)) return false;

  const expectedShipping =
    subtotalCents > DEMO_FREE_SHIPPING_THRESHOLD_CENTS
      ? "complimentary"
      : value.shipping === "standard" || value.shipping === "express"
        ? value.shipping
        : null;
  const expectedShippingCost =
    expectedShipping === "standard"
      ? DEMO_SHIPPING_COST_CENTS.standard
      : expectedShipping === "express"
        ? DEMO_SHIPPING_COST_CENTS.express
        : 0;

  return (
    expectedShipping !== null &&
    value.shipping === expectedShipping &&
    value.subtotalCents === subtotalCents &&
    value.shippingCostCents === expectedShippingCost &&
    value.totalCents === subtotalCents + expectedShippingCost
  );
}
