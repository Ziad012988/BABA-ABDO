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

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { categories, products } = await readCatalog();
  const { category: requestedCategory } = await searchParams;
  const selectedCategory = categories.some((category) => category.id === requestedCategory) ? requestedCategory : null;
  return (
    <main className="min-h-[65vh] pb-8">
      <CategoryGrid showTitle compact categories={categories} selectedCategory={selectedCategory} />
      <ProductShowcase view="all" initialProducts={products} initialCategories={categories} initialCategory={selectedCategory} />
      <PromoBanners />
    </main>
  );
}
