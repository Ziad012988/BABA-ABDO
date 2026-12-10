import { catalogData } from "./products";

export type Category = {
  id: string;
  nameAr: string;
  nameEn: string;
  image: string;
};

export type CategoryId = Category["id"];
export type ProductColor = { name?: string; hex: string; image?: string; images?: string[]; productName?: string; description?: string };

export type Product = {
  id: string;
  name: string;
  category?: CategoryId;
  collections?: string[];
  image: string;
  images?: string[];
  colors?: ProductColor[];
  price: number;
  oldPrice?: number;
  rating?: string;
  discount?: string;
  description?: string;
  sizes?: string[];
  stock?: number | null;
};

export const categories: Category[] = catalogData.categories as unknown as Category[];
function withoutColorNames(product: Product): Product {
  return {
    ...product,
    colors: product.colors?.map(({ name: _legacyName, ...color }) => color),
  };
}

export const products: Product[] = (catalogData.products as unknown as Product[]).map(withoutColorNames);

export function getProductColorName(product: Product, colorHex?: string): string {
  return product.colors?.find((color) => color.hex.toLowerCase() === colorHex?.toLowerCase())?.productName ?? product.name;
}

export function getProductColorImage(product: Product, colorHex?: string): string {
  const color = product.colors?.find((option) => option.hex.toLowerCase() === colorHex?.toLowerCase());
  return color?.image ?? color?.images?.[0] ?? product.image;
}
