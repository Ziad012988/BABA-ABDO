import "server-only";
import { catalogData } from "./products";
import type { Category, Product } from "./store-data";

export function readCatalog(): { categories: Category[]; products: Product[] } {
  return {
    categories: catalogData.categories as unknown as Category[],
    products: catalogData.products.map((product) => ({
      ...product,
      images: product.images ?? [],
      colors: product.colors ?? [],
    })) as unknown as Product[],
  };
}
