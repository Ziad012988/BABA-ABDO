import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../lib/auth/admin";
import { categorySchema } from "../../../../lib/validations/admin";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { data, error } = await session.supabase.from("categories").select("*, products(count)").order("sort_order");
  return error ? NextResponse.json({ error: "query_failed" }, { status: 503 }) : NextResponse.json({ data });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const input = categorySchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "invalid_category" }, { status: 400 });
  const c = input.data;
  const { data, error } = await session.supabase.from("categories").insert({ id: c.id, name_ar: c.nameAr, name_en: c.nameEn, image: c.image, is_active: c.isActive, sort_order: c.sortOrder }).select().single();
  return error ? NextResponse.json({ error: error.code === "23505" ? "duplicate_category" : "save_failed" }, { status: error.code === "23505" ? 409 : 400 }) : NextResponse.json({ data }, { status: 201 });
}
