import type { Metadata } from "next";
import BenefitsBar from "../components/benefits-bar";
import CategoryGrid from "../components/category-grid";
import HeroBanner from "../components/hero-banner";
import ProductShowcase from "../components/product-showcase";
import PromoBanners from "../components/promo-banners";
import { readCatalog } from "../data/server-catalog";

export const metadata: Metadata = {
  title: "ملابس رجالي عصرية من بابا عبدو | BABABDO",
  description: "اكتشف أحدث ملابس BABABDO الرجالي: هوديز، تيشيرتات، جاكيتات وبناطيل بتصميمات وألوان متنوعة.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const { products, categories } = await readCatalog();
  return (
    <main className="min-h-screen bg-[#f7f7f6] text-gray-950">
      <HeroBanner />
      <CategoryGrid showTitle categories={categories} />
      <ProductShowcase initialProducts={products} initialCategories={categories} />
      <PromoBanners />
      <BenefitsBar />
    </main>
  );
}
