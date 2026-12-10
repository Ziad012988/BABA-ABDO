import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../lib/auth/admin";

export async function GET(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 25));
  const query = (params.get("q") ?? "").trim().replace(/[(),%]/g, " ").slice(0, 80);
  let builder = session.supabase.from("customers").select("id,name,phone,email,city,address,created_at,orders(id,total,status,created_at)", { count: "exact" }).order("created_at", { ascending: false });
  if (query) builder = builder.or(`name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`);
  const { data, count, error } = await builder.range((page - 1) * limit, page * limit - 1);
  return error ? NextResponse.json({ error: "query_failed" }, { status: 503 }) : NextResponse.json({ data, count: count ?? 0, page, limit });
}
