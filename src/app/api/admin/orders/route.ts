import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "../../../../lib/auth/admin";

const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export async function GET(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 20));
  const status = params.get("status") ?? "";
  const query = (params.get("q") ?? "").trim().replace(/[(),%]/g, " ").slice(0, 80);
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const sort = params.get("sort") ?? "newest";
  let builder = session.supabase.from("orders").select("id,order_number,customer_name,customer_phone,customer_city,subtotal,shipping_cost,total,status,created_at", { count: "exact" });
  if (sort === "oldest") builder = builder.order("created_at", { ascending: true });
  else if (sort === "total_asc") builder = builder.order("total", { ascending: true });
  else if (sort === "total_desc") builder = builder.order("total", { ascending: false });
  else builder = builder.order("created_at", { ascending: false });
  if (statuses.includes(status as typeof statuses[number])) builder = builder.eq("status", status);
  if (query) builder = builder.or(`order_number.ilike.%${query}%,customer_name.ilike.%${query}%,customer_phone.ilike.%${query}%`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(from)) builder = builder.gte("created_at", `${from}T00:00:00.000Z`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(to)) builder = builder.lte("created_at", `${to}T23:59:59.999Z`);
  const [list, ...statusResults] = await Promise.all([builder.range((page - 1) * limit, page * limit - 1), ...statuses.map((key) => session.supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", key))]);
  if (list.error) return NextResponse.json({ error: "query_failed" }, { status: 503 });
  const statusCounts = Object.fromEntries(statuses.map((key, index) => [key, statusResults[index].count ?? 0]));
  return NextResponse.json({ data: list.data, count: list.count ?? 0, page, limit, statusCounts });
}

export async function PATCH(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const schema = z.object({ id: z.uuid(), status: z.enum(statuses).optional(), notes: z.string().max(2000).optional() }).refine((v) => v.status || v.notes !== undefined);
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "invalid_update" }, { status: 400 });
  const { id, status, notes } = input.data;
  const { data: current, error: currentError } = await session.supabase.from("orders").select("status").eq("id", id).maybeSingle();
  if (currentError || !current) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (status) updates.status = status;
  if (notes !== undefined) updates.notes = notes;
  const { data, error } = await session.supabase.from("orders").update(updates).eq("id", id).select("id,order_number,status,notes,total,updated_at").single();
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 400 });
  if (status && status !== current.status) {
    const { error: historyError } = await session.supabase.from("order_status_history").insert({ order_id: id, old_status: current.status, new_status: status, changed_by: session.userId, note: notes ?? "" });
    if (historyError) console.error("Order status history could not be saved", historyError.code);
  }
  return NextResponse.json({ data });
}
