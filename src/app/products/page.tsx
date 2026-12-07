import CategoryGrid from "../../components/category-grid";
import ProductShowcase from "../../components/product-showcase";
import PromoBanners from "../../components/promo-banners";

export default function ProductsPage() {
  return (
    <main className="min-h-[65vh] pb-8">
      <CategoryGrid showTitle compact />
      <ProductShowcase view="all" />
      <PromoBanners />
    </main>
  );
}