import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "../../../../lib/auth/admin";

const colorSchema = z.object({ name: z.string().trim().min(1).max(40), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/), image: z.string().max(1000).optional(), images: z.array(z.string().max(1000)).max(20).optional(), productName: z.string().max(120).optional(), description: z.string().max(1000).optional() });
const productSchema = z.object({
  id: z.string().trim().min(2).max(100).regex(/^[a-z0-9][a-z0-9-]*$/),
  name: z.string().trim().min(2).max(120),
  nameEn: z.string().max(120).optional(),
  categoryId: z.string().max(80).nullable().optional(),
  price: z.number().nonnegative().max(1_000_000),
  oldPrice: z.number().positive().max(1_000_000).nullable().optional(),
  rating: z.string().max(10).optional(),
  discount: z.string().max(20).optional(),
  description: z.string().max(4000),
  image: z.string().min(1).max(1000),
  images: z.array(z.string().max(1000)).max(30),
  sizes: z.array(z.string().max(24)).max(30),
  colors: z.array(colorSchema).max(30),
  collections: z.array(z.string().max(60)).max(30),
  stock: z.number().int().nonnegative().nullable(),
  isActive: z.boolean(),
});

export async function GET(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 20));
  const query = (params.get("q") ?? "").trim().replace(/[(),%]/g, " ").slice(0, 80);
  const category = params.get("category") ?? "";
  const active = params.get("active");
  let builder = session.supabase.from("products").select("*, categories(name_ar,name_en)", { count: "exact" });
  const sort = params.get("sort") ?? "created_at";
  if (sort === "name") builder = builder.order("name");
  else if (sort === "price") builder = builder.order("price");
  else builder = builder.order("sort_order").order("created_at", { ascending: false });
  if (query) builder = builder.or(`name.ilike.%${query}%,id.ilike.%${query}%`);
  if (category) builder = builder.eq("category_id", category);
  if (active === "true" || active === "false") builder = builder.eq("is_active", active === "true");
  const { data, count, error } = await builder.range((page - 1) * limit, page * limit - 1);
  if (error) return NextResponse.json({ error: "query_failed" }, { status: 503 });
  return NextResponse.json({ data, count: count ?? 0, page, limit });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const input = productSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "invalid_product", issues: input.error.issues }, { status: 400 });
  const p = input.data;
  const { data, error } = await session.supabase.from("products").insert({ id: p.id, name: p.name, name_en: p.nameEn ?? null, category_id: p.categoryId ?? null, price: p.price, old_price: p.oldPrice ?? null, rating: p.rating ?? null, discount: p.discount ?? null, description: p.description, image: p.image, images: p.images, sizes: p.sizes, colors: p.colors, collections: p.collections, stock: p.stock, is_active: p.isActive }).select().single();
  if (error) return NextResponse.json({ error: error.code === "23505" ? "duplicate_product" : "save_failed" }, { status: error.code === "23505" ? 409 : 400 });
  return NextResponse.json({ data }, { status: 201 });
}
