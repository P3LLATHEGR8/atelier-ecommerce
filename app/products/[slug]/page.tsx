import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "./product-detail";
import { getProductBySlug, products } from "@/lib/products";

export const instant = false;

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) return { title: "Product Not Found" };

  const description = `${product.name}, ${product.category.toLowerCase()} from the ATELIER considered collection.`;

  return {
    title: product.name,
    description,
    openGraph: {
      type: "website",
      title: `${product.name} | ATELIER`,
      description,
      images: product.images.map((image) => ({
        url: image,
        alt: product.name,
      })),
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) notFound();

  return <ProductDetail product={product} />;
}
