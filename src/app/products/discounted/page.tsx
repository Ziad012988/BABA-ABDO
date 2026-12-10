import type { Metadata } from "next";
import ProductShowcase from "../../../components/product-showcase";
import { readCatalog } from "../../../data/server-catalog";

export const metadata: Metadata = {
  title: "عروض وخصومات الملابس الرجالي",
  description: "تصفح منتجات BABABDO التي عليها خصومات، وتحقق من السعر الحالي والتفاصيل قبل الشراء.",
  alternates: { canonical: "/products/discounted" },
};

export default async function DiscountedProductsPage() {
  const { categories, products } = await readCatalog();
  return (
    <main className="min-h-[65vh] pb-8">
      <ProductShowcase view="discounted" initialProducts={products} initialCategories={categories} />
    </main>
  );
}
