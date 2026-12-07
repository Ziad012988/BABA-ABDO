import type { StoreOrder } from "./orders";

export const STORE_WHATSAPP_NUMBER = "201123506524";
const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);

export function buildWhatsAppOrderMessage(order: StoreOrder): string {
  const itemLines = order.lines.map((line) => `• ${line.name} × ${line.quantity} — EGP ${money(line.price * line.quantity)}`);
  const shipping = order.shipping === 0 ? "مجاني" : "يتم تأكيده حسب العنوان";
  const total = order.total === null ? "يُحدد بعد تأكيد تكلفة الشحن" : `EGP ${money(order.total)}`;
  const customerLines = [
    "بيانات العميل:",
    `الاسم: ${order.customer.name}`,
    `رقم الهاتف: ${order.customer.phone}`,
    `المحافظة / المدينة: ${order.customer.city}`,
    `العنوان: ${order.customer.address}`,
    order.customer.notes ? `ملاحظات التوصيل: ${order.customer.notes}` : "",
  ].filter(Boolean);

  return [
    "طلب جديد من BABABDO",
    `رقم الطلب: ${order.id}`,
    ...customerLines,
    "تفاصيل المنتجات:",
    ...itemLines,
    `قيمة المنتجات: EGP ${money(order.subtotal)}`,
    `الشحن: ${shipping}`,
    `الإجمالي بعد الشحن: ${total}`,
    "طريقة الدفع: عند الاستلام",
  ].join("\n");
}

export function getWhatsAppOrderUrl(order: StoreOrder): string {
  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppOrderMessage(order))}`;
}