import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "../../../../lib/auth/admin";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const [{ data: settings, error: settingError }, { data: shipping, error: shippingError }] = await Promise.all([
    session.supabase.from("store_settings").select("key,value,updated_at"),
    session.supabase.from("shipping_rates").select("governorate,zone,price").order("zone").order("governorate"),
  ]);
  if (settingError || shippingError) return NextResponse.json({ error: "settings_unavailable" }, { status: 503 });
  return NextResponse.json({ settings: Object.fromEntries((settings ?? []).map((item) => [item.key, item.value])), shipping: shipping ?? [] });
}

export async function PATCH(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const schema = z.object({ settings: z.record(z.string().max(60), z.unknown()).optional(), shipping: z.array(z.object({ governorate: z.string().min(2).max(80), zone: z.enum(["cairo_giza","delta_canal","upper_egypt","remote","custom"]), price: z.number().nonnegative().max(10000) })).max(27).optional() }).refine((value) => value.settings || value.shipping);
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "invalid_settings" }, { status: 400 });
  if (input.data.settings) {
    const rows = Object.entries(input.data.settings).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString(), updated_by: session.userId }));
    const { error } = await session.supabase.from("store_settings").upsert(rows, { onConflict: "key" });
    if (error) return NextResponse.json({ error: "settings_save_failed" }, { status: 400 });
  }
  if (input.data.shipping) {
    const { error } = await session.supabase.from("shipping_rates").upsert(input.data.shipping.map((row) => ({ ...row, updated_at: new Date().toISOString() })), { onConflict: "governorate" });
    if (error) return NextResponse.json({ error: "shipping_save_failed" }, { status: 400 });
  }
  return NextResponse.json({ saved: true });
}
