export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  type: "Clothing" | "Accessories";
  price: number;
  images: string[];
  label: string;
  sizes?: string[];
};

export const products: Product[] = [
  {
    id: 1,
    slug: "the-essential-overshirt",
    name: "The Essential Overshirt",
    category: "CLOTHING",
    type: "Clothing",
    price: 125,
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85",
    ],
    label: "BESTSELLER",
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 2,
    slug: "relaxed-everyday-shirt",
    name: "Relaxed Everyday Shirt",
    category: "CLOTHING",
    type: "Clothing",
    price: 89,
    images: [
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&q=85",
    ],
    label: "NEW ARRIVAL",
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: 3,
    slug: "the-everyday-carryall",
    name: "The Everyday Carryall",
    category: "ACCESSORIES",
    type: "Accessories",
    price: 145,
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&q=85",
    ],
    label: "EDITOR'S PICK",
  },
  {
    id: 4,
    slug: "essential-knitwear",
    name: "Essential Knitwear",
    category: "CLOTHING",
    type: "Clothing",
    price: 110,
    images: [
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=85",
    ],
    label: "EVERYDAY ESSENTIAL",
    sizes: ["XS", "S", "M", "L", "XL"],
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}
