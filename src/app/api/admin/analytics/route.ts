import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../lib/auth/admin";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { data, error } = await session.supabase.rpc("admin_dashboard_overview");
  return error ? NextResponse.json({ error: "analytics_unavailable" }, { status: 503 }) : NextResponse.json({ data });
}
