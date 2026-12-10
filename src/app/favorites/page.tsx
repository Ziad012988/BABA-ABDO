import type { Metadata } from "next";
import ProductShowcase from "../../components/product-showcase";
import { readCatalog } from "../../data/server-catalog";

export const metadata: Metadata = {
  title: "المفضلة",
  robots: { index: false, follow: true },
};

export default async function FavoritesPage() {
  const { categories, products } = await readCatalog();
  return (
    <main className="min-h-[65vh] pb-12">
      <ProductShowcase view="favorites" initialProducts={products} initialCategories={categories} />
    </main>
  );
}
