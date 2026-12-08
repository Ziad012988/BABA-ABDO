import type { Metadata } from "next";
import BenefitsBar from "../components/benefits-bar";
import CategoryGrid from "../components/category-grid";
import HeroBanner from "../components/hero-banner";
import ProductShowcase from "../components/product-showcase";
import PromoBanners from "../components/promo-banners";

export const metadata: Metadata = {
  title: "ملابس رجالي عصرية من بابا عبدو | BABABDO",
  description: "اكتشف أحدث ملابس BABABDO الرجالي: هوديز، تيشيرتات، جاكيتات وبناطيل بتصميمات وألوان متنوعة.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f7f6] text-gray-950">
      <HeroBanner />
      <CategoryGrid />
      <ProductShowcase />
      <PromoBanners />
      <BenefitsBar />
    </main>
  );
}
