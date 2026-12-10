import "server-only";
import { catalogData } from "./products";
import type { Category, Product, ProductColor } from "./store-data";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { createClient } from "../lib/supabase/server";

const localCatalog = (): { categories: Category[]; products: Product[] } => ({
    categories: catalogData.categories as unknown as Category[],
    products: catalogData.products.map((product) => ({
      ...product,
      images: product.images ?? [],
      colors: (product.colors ?? []).map(({ name: _legacyName, ...color }) => color),
    })) as unknown as Product[],
  });

export async function readCatalog(): Promise<{ categories: Category[]; products: Product[] }> {
  if (!isSupabaseConfigured()) return localCatalog();
  const supabase = await createClient();
  const [{ data: categoryRows, error: categoryError }, { data: productRows, error: productError }] = await Promise.all([
    supabase.from("categories").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("products").select("*").eq("is_active", true).order("sort_order").order("created_at", { ascending: false }),
  ]);
  if (categoryError || productError) {
    throw new Error(`Supabase catalog query failed: ${categoryError?.message ?? productError?.message}`);
  }
  const categories: Category[] = (categoryRows ?? []).map((row) => ({
    id: row.id,
    nameAr: row.name_ar,
    nameEn: row.name_en,
    image: row.image,
  }));
  const products: Product[] = (productRows ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category_id ?? undefined,
    image: row.image,
    images: row.images ?? [],
    price: Number(row.price),
    ...(row.old_price == null ? {} : { oldPrice: Number(row.old_price) }),
    ...(row.rating == null ? {} : { rating: row.rating }),
    ...(row.discount == null ? {} : { discount: row.discount }),
    ...(row.description ? { description: row.description } : {}),
    sizes: row.sizes ?? [],
    stock: row.stock == null ? null : Number(row.stock),
    colors: ((row.colors ?? []) as ProductColor[]).map(({ name: _legacyName, ...color }) => color),
    collections: row.collections ?? [],
  }));
  return { categories, products };
}
