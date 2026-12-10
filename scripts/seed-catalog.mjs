import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import typescript from "typescript";
import { createClient } from "@supabase/supabase-js";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const sourcePath = path.join(import.meta.dirname, "../src/data/products.ts");
const source = fs.readFileSync(sourcePath, "utf8");
const compiled = typescript.transpile(source, { module: typescript.ModuleKind.CommonJS, target: typescript.ScriptTarget.ES2022 });
const catalogModule = { exports: {} };
new Function("module", "exports", compiled)(catalogModule, catalogModule.exports);
const catalog = catalogModule.exports.catalogData;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
if (!url || !secretKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in your local environment before seeding.");
  process.exit(1);
}

async function main() {
  const supabase = createClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const categories = catalog.categories.map((item, index) => ({ id: item.id, name_ar: item.nameAr, name_en: item.nameEn, image: item.image, is_active: true, sort_order: index }));
  const { error: categoryError } = await supabase.from("categories").upsert(categories, { onConflict: "id", ignoreDuplicates: true });
  if (categoryError) throw categoryError;
  const products = catalog.products.map((item, index) => ({
    id: item.id,
    name: item.name,
    category_id: item.category ?? null,
    price: item.price,
    old_price: item.oldPrice ?? null,
    description: item.description ?? "",
    image: item.image,
    images: item.images ?? [],
    sizes: item.sizes ?? [],
    colors: item.colors ?? [],
    collections: item.collections ?? [],
    rating: item.rating ?? null,
    discount: item.discount ?? null,
    stock: null,
    is_active: true,
    sort_order: index,
  }));
  const { error: productError } = await supabase.from("products").upsert(products, { onConflict: "id", ignoreDuplicates: true });
  if (productError) throw productError;
  console.log(`Catalog seed checked ${categories.length} categories and ${products.length} products; existing rows were preserved.`);
}

main().catch((error) => { console.error("Catalog migration failed:", error.message); process.exit(1); });
