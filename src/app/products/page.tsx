import type { Metadata } from "next";
import CategoryGrid from "../../components/category-grid";
import ProductShowcase from "../../components/product-showcase";
import PromoBanners from "../../components/promo-banners";

export const metadata: Metadata = {
  title: "كل المنتجات",
  description: "تصفح كل منتجات BABABDO من الملابس الرجالي، واختر المنتج واللون والمقاس المناسب لك.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <main className="min-h-[65vh] pb-8">
      <CategoryGrid showTitle compact />
      <ProductShowcase view="all" />
      <PromoBanners />
    </main>
  );
}
