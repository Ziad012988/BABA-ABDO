import type { Metadata } from "next";
import CategoryGrid from "../../components/category-grid";
import ProductShowcase from "../../components/product-showcase";
import PromoBanners from "../../components/promo-banners";
import { readCatalog } from "../../data/server-catalog";

export const metadata: Metadata = {
  title: "كل المنتجات",
  description: "تصفح كل منتجات BABABDO من الملابس الرجالي، واختر المنتج واللون والمقاس المناسب لك.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage() {
  const { categories, products } = await readCatalog();
  return (
    <main className="min-h-[65vh] pb-8">
      <CategoryGrid showTitle compact categories={categories} />
      <ProductShowcase view="all" initialProducts={products} initialCategories={categories} />
      <PromoBanners />
    </main>
  );
}
