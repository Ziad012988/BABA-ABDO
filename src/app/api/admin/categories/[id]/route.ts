import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../../lib/auth/admin";
import { categorySchema } from "../../../../../lib/validations/admin";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const input = categorySchema.safeParse(await request.json().catch(() => null));
  if (!input.success || input.data.id !== id) return NextResponse.json({ error: "invalid_category" }, { status: 400 });
  const c = input.data;
  const { data, error } = await session.supabase.from("categories").update({ name_ar: c.nameAr, name_en: c.nameEn, image: c.image, is_active: c.isActive, sort_order: c.sortOrder, updated_at: new Date().toISOString() }).eq("id", id).select().maybeSingle();
  return error ? NextResponse.json({ error: "save_failed" }, { status: 400 }) : data ? NextResponse.json({ data }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const { count, error: productsError } = await session.supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
  if (productsError) return NextResponse.json({ error: "query_failed" }, { status: 503 });
  if (count) return NextResponse.json({ error: "category_has_products" }, { status: 409 });
  const { error } = await session.supabase.from("categories").delete().eq("id", id);
  return error ? NextResponse.json({ error: "delete_failed" }, { status: 409 }) : NextResponse.json({ deleted: true });
}
