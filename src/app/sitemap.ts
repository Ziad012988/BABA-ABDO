import type { MetadataRoute } from "next";
import { products as bundledProducts } from "../data/store-data";
import { readCatalog } from "../data/server-catalog";
import { productImageUrls, siteUrl } from "../lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let products = bundledProducts;

  try {
    products = (await readCatalog()).products;
  } catch (error) {
    console.error("Could not load the live catalog for the sitemap", error);
  }

  const productPages: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${siteUrl}/products/${product.id}`,
    changeFrequency: "weekly",
    priority: 0.7,
    images: productImageUrls(product),
  }));

  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/products/discounted`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/products/new-collection`, changeFrequency: "weekly", priority: 0.8 },
    ...productPages,
  ];
}
