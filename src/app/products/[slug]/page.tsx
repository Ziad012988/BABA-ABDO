import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailView from "../../../components/product-detail-view";
import { readCatalog } from "../../../data/server-catalog";
import { absoluteUrl, getProductSeoDescription, getProductSeoName, productImageUrls, safeJsonLd, siteUrl } from "../../../lib/seo";

export const dynamic = "force-dynamic";

type ProductPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await readCatalog();
  const product = products.find((item) => item.id === slug);
  if (!product) return { title: "المنتج غير موجود", robots: { index: false, follow: false } };

  const name = getProductSeoName(product);
  const description = getProductSeoDescription(product);
  const url = absoluteUrl(`/products/${product.id}`);
  const images = productImageUrls(product);

  return {
    title: name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${name} | ملابس BABABDO`,
      description,
      url,
      type: "website",
      images: images.map((image) => ({ url: image, alt: name })),
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | BABABDO`,
      description,
      images,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const catalog = await readCatalog();
  const product = catalog.products.find((item) => item.id === slug);

  if (!product) notFound();

  const name = getProductSeoName(product);
  const description = getProductSeoDescription(product);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: productImageUrls(product),
    sku: product.id,
    category: product.category,
    brand: { "@type": "Brand", name: "BABABDO" },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/products/${product.id}`),
      priceCurrency: "EGP",
      price: product.price,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "BABABDO" },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "كل المنتجات", item: absoluteUrl("/products") },
      { "@type": "ListItem", position: 3, name, item: absoluteUrl(`/products/${product.id}`) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <ProductDetailView
        key={product.id}
        product={product}
        categories={catalog.categories}
        allProducts={catalog.products}
      />
    </>
  );
}
