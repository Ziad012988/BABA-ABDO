import { NextResponse } from "next/server";
import { getProductColorImage, getProductColorName, products } from "../../../../data/store-data";
import { buildOrderNotificationMessage } from "../../../../data/order-notification";
import { EGYPTIAN_GOVERNORATES, isValidCustomerName, normalizeEgyptianMobileNumber } from "../../../../data/customer-validation";
import { getShippingPrice } from "../../../../data/shipping";

export const runtime = "nodejs";
const attempts = new Map<string, { count: number; expiresAt: number }>();

type Customer = { name: string; phone: string; city: string; address: string; notes: string };
const clean = (value: unknown, max: number) => typeof value === "string" ? value.replace(/[\r\n\t]+/g, " ").trim().slice(0, max) : "";

function validRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return false;
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const now = Date.now();
  for (const [ip, item] of attempts) if (item.expiresAt <= now) attempts.delete(ip);
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const previous = attempts.get(ip);
  if (previous && previous.count >= 5 && previous.expiresAt > now) return false;
  attempts.set(ip, previous && previous.expiresAt > now ? { ...previous, count: previous.count + 1 } : { count: 1, expiresAt: now + 60_000 });
  return true;
}

function normalizeOrder(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const id = clean(input.id, 40);
  if (!/^BAB-[A-Z0-9-]{4,40}$/.test(id) || !input.customer || typeof input.customer !== "object") return null;
  const rawCustomer = input.customer as Record<string, unknown>;
  const name = clean(rawCustomer.name, 80).replace(/\s+/g, " ");
  const phone = normalizeEgyptianMobileNumber(clean(rawCustomer.phone, 24));
  const city = clean(rawCustomer.city, 80);
  const address = clean(rawCustomer.address, 240).replace(/\s+/g, " ");
  const customer: Customer = {
    name,
    phone: phone ?? "",
    city,
    address,
    notes: clean(rawCustomer.notes, 180),
  };
  if (!isValidCustomerName(name) || !phone || !EGYPTIAN_GOVERNORATES.includes(city as (typeof EGYPTIAN_GOVERNORATES)[number]) || address.length < 8) return null;
  if (!Array.isArray(input.lines) || input.lines.length < 1 || input.lines.length > 30) return null;

  const lines = [];
  for (const rawLine of input.lines) {
    if (!rawLine || typeof rawLine !== "object") return null;
    const line = rawLine as Record<string, unknown>;
    if (typeof line.productId !== "string" || typeof line.quantity !== "number" || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) return null;
    const product = products.find((item) => item.id === line.productId);
    if (!product) return null;
    const size = clean(line.size, 24);
    const color = clean(line.color, 40);
    if (size && product.sizes?.length && !product.sizes.includes(size)) return null;
    if (color && !product.colors?.some((option) => option.name === color)) return null;
    const selectedColor = color || product.colors?.[0]?.name;
    lines.push({
      productId: product.id,
      name: getProductColorName(product, selectedColor),
      image: getProductColorImage(product, selectedColor),
      price: product.price,
      size,
      color: selectedColor,
      quantity: line.quantity,
    });
  }
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const shipping = getShippingPrice(city as (typeof EGYPTIAN_GOVERNORATES)[number]);
  return {
    id,
    createdAt: new Date().toISOString(),
    customer,
    paymentMethod: "cash_on_delivery" as const,
    lines,
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}

export async function POST(request: Request) {
  if (!validRequest(request)) return NextResponse.json({ sent: false }, { status: 429 });

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ sent: false }, { status: 400 }); }
  const order = normalizeOrder(body);
  if (!order) return NextResponse.json({ sent: false }, { status: 400 });

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    console.error("Telegram order notification is not configured on the server.");
    return NextResponse.json({ sent: false, reason: "not_configured" }, { status: 503 });
  }

  const text = buildOrderNotificationMessage(order);
  if (text.length > 4096) {
    console.error("Telegram order notification exceeds the message limit.", { orderId: order.id });
    return NextResponse.json({ sent: false }, { status: 422 });
  }

  let response: Response;
  try {
    response = await fetch("https://api.telegram.org/bot" + botToken + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      cache: "no-store",
    });
  } catch {
    console.error("Telegram order notification request failed to reach Telegram.");
    return NextResponse.json({ sent: false }, { status: 502 });
  }

  const result = await response.json().catch(() => null) as { ok?: boolean; error_code?: number } | null;
  if (!response.ok || result?.ok !== true) {
    console.error("Telegram rejected the order notification.", { status: response.status, code: result?.error_code });
    return NextResponse.json({ sent: false }, { status: 502 });
  }
  return NextResponse.json({ sent: true });
}
