import { NextResponse } from "next/server";
import { z } from "zod";
import { EGYPTIAN_GOVERNORATES, isValidCustomerName, normalizeEgyptianMobileNumber } from "../../../data/customer-validation";
import { createClient } from "../../../lib/supabase/server";
import { isSupabaseConfigured } from "../../../lib/supabase/config";

const lineSchema = z.object({ productId: z.string().min(1).max(100), size: z.string().max(24).default(""), color: z.string().max(40).default(""), quantity: z.number().int().min(1).max(99) });
const orderSchema = z.object({
  orderNumber: z.string().regex(/^BAB-[A-Z0-9-]{4,40}$/),
  customer: z.object({ name: z.string().trim().min(3).max(80), phone: z.string().max(24), city: z.enum(EGYPTIAN_GOVERNORATES), address: z.string().trim().min(8).max(240), email: z.email().optional().or(z.literal("")), notes: z.string().max(180).default("") }),
  lines: z.array(lineSchema).min(1).max(30),
});

const attempts = new Map<string, { count: number; until: number }>();

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "database_not_configured" }, { status: 503 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  for (const [key, item] of attempts) if (item.until <= now) attempts.delete(key);
  const old = attempts.get(ip);
  if (old && old.count >= 5 && old.until > now) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  attempts.set(ip, old && old.until > now ? { ...old, count: old.count + 1 } : { count: 1, until: now + 60_000 });
  const body = orderSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "invalid_order" }, { status: 400 });
  if (!isValidCustomerName(body.data.customer.name)) return NextResponse.json({ error: "invalid_customer" }, { status: 400 });
  const phone = normalizeEgyptianMobileNumber(body.data.customer.phone);
  if (!phone) return NextResponse.json({ error: "invalid_phone" }, { status: 400 });
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_customer_order", {
    p_order_number: body.data.orderNumber,
    p_customer: { ...body.data.customer, phone },
    p_lines: body.data.lines,
  });
  if (error) {
    console.error("Secure order creation failed", { code: error.code });
    const invalid = /invalid_|product_unavailable|insufficient_stock/.test(error.message);
    return NextResponse.json({ error: invalid ? error.message : "order_save_failed" }, { status: invalid ? 400 : 503 });
  }
  return NextResponse.json(data, { status: 201, headers: { "Cache-Control": "no-store" } });
}
