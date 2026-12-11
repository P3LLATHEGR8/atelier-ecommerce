import type { Metadata } from "next";
import CheckoutConfirmation from "./checkout-confirmation";

export const metadata: Metadata = {
  title: "Order Confirmation | ATELIER",
  description: "Review your ATELIER demonstration order.",
};

export default function CheckoutConfirmationPage() {
  return <CheckoutConfirmation />;
}
