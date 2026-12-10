import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeEgyptianMobileNumber } from "../../../../data/customer-validation";
import { createClient } from "../../../../lib/supabase/server";
import { isSupabaseConfigured } from "../../../../lib/supabase/config";

export const dynamic = "force-dynamic";

const requestSchema = z.object({
  orders: z.array(z.object({
    orderNumber: z.string().regex(/^BAB-[A-Z0-9-]{4,40}$/),
    phone: z.string().max(24),
  })).max(50),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "database_not_configured" }, { status: 503 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_lookup" }, { status: 400 });
  const orders = parsed.data.orders.flatMap(({ orderNumber, phone }) => {
    const normalizedPhone = normalizeEgyptianMobileNumber(phone);
    return normalizedPhone ? [{ orderNumber, phone: normalizedPhone }] : [];
  });
  if (!orders.length) return NextResponse.json({ statuses: [] }, { headers: { "Cache-Control": "no-store" } });

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_customer_order_statuses", { p_orders: orders });
  if (error) {
    console.error("Customer order status lookup failed", { code: error.code });
    return NextResponse.json({ error: "lookup_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json({ statuses: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
}
