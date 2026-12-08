import type { MetadataRoute } from "next";
import { products } from "../data/store-data";
import { productImageUrls, siteUrl } from "../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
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
