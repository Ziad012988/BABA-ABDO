import type { Metadata } from "next";
import ProductShowcase from "../../../components/product-showcase";

export const metadata: Metadata = {
  title: "عروض وخصومات الملابس الرجالي",
  description: "تصفح منتجات BABABDO التي عليها خصومات، وتحقق من السعر الحالي والتفاصيل قبل الشراء.",
  alternates: { canonical: "/products/discounted" },
};

export default function DiscountedProductsPage() {
  return (
    <main className="min-h-[65vh] pb-8">
      <ProductShowcase view="discounted" />
    </main>
  );
}
