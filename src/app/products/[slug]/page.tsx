import { notFound } from "next/navigation";
import ProductDetailView from "../../../components/product-detail-view";
import { readCatalog } from "../../../data/server-catalog";

export const dynamic = "force-dynamic";

type ProductPageProps = { params: Promise<{ slug: string }> };

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const catalog = await readCatalog();
  const product = catalog.products.find((item) => item.id === slug);

  if (!product) notFound();

  return (
    <ProductDetailView
      key={product.id}
      product={product}
      categories={catalog.categories}
      allProducts={catalog.products}
    />
  );
}
