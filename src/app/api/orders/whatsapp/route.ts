import { NextResponse } from "next/server";
import { getProductColorImage, getProductColorName, products } from "../../../../data/store-data";
import { buildWhatsAppOrderMessage, STORE_WHATSAPP_NUMBER } from "../../../../data/whatsapp-order";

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
  const customer: Customer = {
    name: clean(rawCustomer.name, 80),
    phone: clean(rawCustomer.phone, 24),
    city: clean(rawCustomer.city, 80),
    address: clean(rawCustomer.address, 240),
    notes: clean(rawCustomer.notes, 180),
  };
  if (!customer.name || !/^[+0-9 ()-]{8,24}$/.test(customer.phone) || !customer.city || !customer.address) return null;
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
  const shipping = subtotal >= 999 ? 0 : null;
  return {
    id,
    createdAt: new Date().toISOString(),
    customer,
    paymentMethod: "cash_on_delivery" as const,
    lines,
    subtotal,
    shipping,
    total: shipping === 0 ? subtotal : null,
  };
}

function requiredEnv(values: Array<string | undefined>) {
  return values.every((value) => typeof value === "string" && value.trim().length > 0);
}

function twilioWhatsAppAddress(value: string) {
  const normalized = value.replace(/^whatsapp:/i, "").trim();
  return "whatsapp:" + (normalized.startsWith("+") ? normalized : "+" + normalized);
}

export async function POST(request: Request) {
  if (!validRequest(request)) return NextResponse.json({ sent: false }, { status: 429 });

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ sent: false }, { status: 400 }); }
  const order = normalizeOrder(body);
  if (!order) return NextResponse.json({ sent: false }, { status: 400 });

  const details = buildWhatsAppOrderMessage(order);
  if (details.length > 1024) {
    console.error("WhatsApp order notification exceeds the approved template parameter limit.", { orderId: order.id });
    return NextResponse.json({ sent: false }, { status: 422 });
  }

  const provider = (process.env.WHATSAPP_PROVIDER ?? "twilio").trim().toLowerCase();
  let response: Response;
  try {
    if (provider === "twilio") {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const apiKey = process.env.TWILIO_API_KEY;
      const apiSecret = process.env.TWILIO_API_SECRET;
      const sender = process.env.TWILIO_WHATSAPP_SENDER;
      const contentSid = process.env.TWILIO_WHATSAPP_CONTENT_SID;
      if (!requiredEnv([accountSid, apiKey, apiSecret, sender, contentSid])) {
        console.error("Twilio WhatsApp order notification is not configured on the server.");
        return NextResponse.json({ sent: false, reason: "not_configured" }, { status: 503 });
      }
      if (!/^AC[0-9a-fA-F]{32}$/.test(accountSid!) || !/^SK[0-9a-fA-F]{32}$/.test(apiKey!) || !/^HX[0-9a-fA-F]{32}$/.test(contentSid!)) {
        console.error("Twilio WhatsApp configuration has an invalid account, API key, or content template SID.");
        return NextResponse.json({ sent: false, reason: "invalid_configuration" }, { status: 503 });
      }
      const senderPhone = sender!.replace(/^whatsapp:/i, "").trim();
      if (!/^\+?[1-9]\d{7,14}$/.test(senderPhone)) {
        console.error("Twilio WhatsApp sender must be an approved phone number in E.164 format.");
        return NextResponse.json({ sent: false, reason: "invalid_configuration" }, { status: 503 });
      }
      const senderAddress = twilioWhatsAppAddress(senderPhone);
      const recipientAddress = twilioWhatsAppAddress(STORE_WHATSAPP_NUMBER);
      if (senderAddress === recipientAddress) {
        console.error("Twilio WhatsApp sender and order recipient must be different numbers.");
        return NextResponse.json({ sent: false, reason: "invalid_configuration" }, { status: 503 });
      }
      const form = new URLSearchParams({
        To: recipientAddress,
        From: senderAddress,
        ContentSid: contentSid!,
        ContentVariables: JSON.stringify({ "1": details }),
      });
      response = await fetch("https://api.twilio.com/2010-04-01/Accounts/" + accountSid + "/Messages.json", {
        method: "POST",
        headers: {
          Authorization: "Basic " + Buffer.from(apiKey + ":" + apiSecret).toString("base64"),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
        cache: "no-store",
      });
    } else if (provider === "meta") {
      const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
      const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
      const templateName = process.env.WHATSAPP_TEMPLATE_NAME;
      const templateLanguage = process.env.WHATSAPP_TEMPLATE_LANGUAGE ?? "ar";
      const apiVersion = process.env.WHATSAPP_GRAPH_API_VERSION;
      if (!requiredEnv([accessToken, phoneNumberId, templateName, apiVersion])) {
        console.error("Meta WhatsApp order notification is not configured on the server.");
        return NextResponse.json({ sent: false, reason: "not_configured" }, { status: 503 });
      }
      response = await fetch("https://graph.facebook.com/" + apiVersion + "/" + phoneNumberId + "/messages", {
        method: "POST",
        headers: { Authorization: "Bearer " + accessToken, "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: STORE_WHATSAPP_NUMBER,
          type: "template",
          template: { name: templateName, language: { code: templateLanguage }, components: [{ type: "body", parameters: [{ type: "text", text: details }] }] },
        }),
        cache: "no-store",
      });
    } else {
      console.error("Unsupported WhatsApp provider configuration.", { provider });
      return NextResponse.json({ sent: false, reason: "invalid_provider" }, { status: 503 });
    }
  } catch {
    console.error("WhatsApp order notification request failed to reach the configured provider.", { provider });
    return NextResponse.json({ sent: false }, { status: 502 });
  }

  if (!response.ok) {
    const result = await response.json().catch(() => null) as { code?: number; error?: { code?: number; type?: string } } | null;
    console.error("WhatsApp order notification rejected by the configured provider.", {
      provider,
      status: response.status,
      code: result?.error?.code ?? result?.code,
      type: result?.error?.type,
    });
    return NextResponse.json({ sent: false }, { status: 502 });
  }
  return NextResponse.json({ sent: true });
}