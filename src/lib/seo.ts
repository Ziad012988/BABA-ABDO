import type { Product } from "../data/store-data";

const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://baba-abdo-omso.vercel.app";

export const siteUrl = new URL(configuredUrl).origin;

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}

export function getProductSeoName(product: Product): string {
  return product.colors?.[0]?.productName || product.name;
}

export function getProductSeoDescription(product: Product): string {
  const description = product.colors?.[0]?.description || product.description;
  if (description?.trim()) return description.trim();

  const sizes = product.sizes?.length ? ` متوفر بمقاسات ${product.sizes.join("، ")}.` : "";
  return `تسوق ${getProductSeoName(product)} من BABABDO للملابس الرجالي.${sizes}`;
}

export function productImageUrls(product: Product): string[] {
  return Array.from(
    new Set([
      product.image,
      ...(product.images ?? []),
      ...(product.colors ?? []).flatMap((color) => [color.image, ...(color.images ?? [])]),
    ].filter((image): image is string => Boolean(image))),
  ).map(absoluteUrl);
}

export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
