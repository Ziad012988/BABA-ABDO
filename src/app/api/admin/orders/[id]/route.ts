import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../../lib/auth/admin";

type Context = { params: Promise<{ id: string }> };
export async function GET(_request: Request, { params }: Context) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const [{ data: order, error }, { data: history }] = await Promise.all([
    session.supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle(),
    session.supabase.from("order_status_history").select("old_status,new_status,note,created_at,changed_by").eq("order_id", id).order("created_at"),
  ]);
  if (error) return NextResponse.json({ error: "query_failed" }, { status: 503 });
  return order ? NextResponse.json({ data: { ...order, history: history ?? [] } }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}
