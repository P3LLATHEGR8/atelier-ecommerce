import type { Metadata } from "next";
import CheckoutExperience from "./checkout-experience";

export const metadata: Metadata = {
  title: "Checkout | ATELIER",
  description: "Complete the ATELIER demonstration checkout.",
};

export default function CheckoutPage() {
  return <CheckoutExperience />;
}
