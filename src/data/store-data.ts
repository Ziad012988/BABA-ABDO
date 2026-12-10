import { catalogData } from "./products";

export type Category = {
  id: string;
  nameAr: string;
  nameEn: string;
  image: string;
};

export type CategoryId = Category["id"];
export type ProductColor = { name: string; hex: string; image?: string; images?: string[]; productName?: string; description?: string };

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
export const products: Product[] = catalogData.products as unknown as Product[];

export function getProductColorName(product: Product, colorName?: string): string {
  return product.colors?.find((color) => color.name === colorName)?.productName ?? product.name;
}

export function getProductColorImage(product: Product, colorName?: string): string {
  const color = product.colors?.find((option) => option.name === colorName);
  return color?.image ?? color?.images?.[0] ?? product.image;
}
