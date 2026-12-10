import type { Metadata } from "next";
import ProductShowcase from "../../../components/product-showcase";
import { readCatalog } from "../../../data/server-catalog";

export const metadata: Metadata = {
  title: "التشكيلة الجديدة",
  description: "اكتشف أحدث قطع الملابس الرجالي المضافة إلى مجموعة BABABDO.",
  alternates: { canonical: "/products/new-collection" },
};

export default async function NewCollectionPage() {
  const { categories, products } = await readCatalog();
  return (
    <main className="min-h-[65vh] pb-8">
      <ProductShowcase view="new-collection" initialProducts={products} initialCategories={categories} />
    </main>
  );
}
