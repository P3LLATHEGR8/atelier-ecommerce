import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ATELIER | Considered Fashion",
    template: "%s | ATELIER",
  },
  description:
    "Discover considered fashion, timeless silhouettes, and thoughtfully selected pieces from ATELIER.",
  applicationName: "ATELIER",
  openGraph: {
    type: "website",
    siteName: "ATELIER",
    title: "ATELIER | Considered Fashion",
    description:
      "Discover considered fashion, timeless silhouettes, and thoughtfully selected pieces from ATELIER.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
