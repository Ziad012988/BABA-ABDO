import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../../lib/auth/admin";
import { productUpdateSchema } from "../../../../../lib/validations/admin";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const { data, error } = await session.supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error) return NextResponse.json({ error: "query_failed" }, { status: 503 });
  return data ? NextResponse.json({ data }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

export async function PATCH(request: Request, { params }: Context) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const { id } = await params;
  if (body && typeof body === "object" && "isActive" in body && Object.keys(body).length === 1 && typeof body.isActive === "boolean") {
    const { data, error } = await session.supabase.from("products").update({ is_active: body.isActive, updated_at: new Date().toISOString() }).eq("id", id).select().maybeSingle();
    if (error) return NextResponse.json({ error: "save_failed" }, { status: 400 });
    return data ? NextResponse.json({ data }) : NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const input = productUpdateSchema.safeParse(body);
  if (!input.success) return NextResponse.json({ error: "invalid_product", issues: input.error.issues }, { status: 400 });
  const p = input.data;
  const { data, error } = await session.supabase.from("products").update({ name: p.name, name_en: p.nameEn ?? null, category_id: p.categoryId ?? null, price: p.price, old_price: p.oldPrice ?? null, rating: p.rating ?? null, discount: p.discount ?? null, description: p.description, image: p.image, images: p.images, sizes: p.sizes, colors: p.colors, collections: p.collections, stock: p.stock, is_active: p.isActive, updated_at: new Date().toISOString() }).eq("id", id).select().maybeSingle();
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 400 });
  return data ? NextResponse.json({ data }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const { error } = await session.supabase.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "delete_failed" }, { status: 409 });
  return NextResponse.json({ deleted: true });
}
