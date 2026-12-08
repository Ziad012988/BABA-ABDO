import type { Metadata } from "next";
import ProductShowcase from "../../components/product-showcase";

export const metadata: Metadata = {
  title: "المفضلة",
  robots: { index: false, follow: true },
};

export default function FavoritesPage() {
  return (
    <main className="min-h-[65vh] pb-12">
      <ProductShowcase view="favorites" />
    </main>
  );
}
