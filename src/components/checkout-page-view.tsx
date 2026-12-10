"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FiMapPin, FiPhone, FiUser } from "react-icons/fi";
import { ORDERS_STORAGE_KEY, type StoreOrder } from "../data/orders";
import { EGYPTIAN_GOVERNORATES, isValidCustomerName, normalizeEgyptianMobileNumber } from "../data/customer-validation";
import { getProductColorImage, getProductColorName } from "../data/store-data";
import { getShippingPrice } from "../data/shipping";
import { isSupabaseConfigured } from "../lib/supabase/config";
import { useStore } from "./store-provider";

const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);

export default function CheckoutPageView() {
  const router = useRouter();
  const { cart, cartTotal, clearCart } = useStore();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [shippingRates, setShippingRates] = useState<Record<string, number>>({});
  const [fieldErrors, setFieldErrors] = useState({ name: "", phone: "", city: "", address: "" });

  useEffect(() => {
    let active = true;
    fetch("/api/shipping", { cache: "no-store" }).then((response) => response.json()).then((result: { data?: { governorate: string; price: number }[] }) => {
      if (active && result.data) setShippingRates(Object.fromEntries(result.data.map((rate) => [rate.governorate, Number(rate.price)])));
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart.length) return;
    const checkoutForm = event.currentTarget;
    const nameField = checkoutForm.elements.namedItem("name");
    const phoneField = checkoutForm.elements.namedItem("phone");
    const cityField = checkoutForm.elements.namedItem("city");
    const addressField = checkoutForm.elements.namedItem("address");
    if (!(nameField instanceof HTMLInputElement) || !(phoneField instanceof HTMLInputElement) || !(cityField instanceof HTMLSelectElement) || !(addressField instanceof HTMLInputElement)) return;

    const normalizedName = nameField.value.trim().replace(/\s+/g, " ");
    const normalizedPhone = normalizeEgyptianMobileNumber(phoneField.value);
    const selectedCity = cityField.value;
    const normalizedAddress = addressField.value.trim().replace(/\s+/g, " ");
    const nextFieldErrors = {
      name: !normalizedName ? "اكتب الاسم بالكامل." : !isValidCustomerName(normalizedName) ? "اكتب الاسم بحروف عربية أو إنجليزية، من 3 إلى 80 حرفًا." : "",
      phone: !phoneField.value.trim() ? "اكتب رقم الموبايل." : !normalizedPhone ? "اكتب رقمًا مصريًا صحيحًا مثل 01012345678 أو +201012345678." : "",
      city: !EGYPTIAN_GOVERNORATES.some((governorate) => governorate === selectedCity) ? "اختر محافظة من القائمة." : "",
      address: !normalizedAddress ? "اكتب العنوان بالتفصيل." : normalizedAddress.length < 8 ? "اكتب عنوانًا من 8 أحرف على الأقل." : "",
    };
    setFieldErrors(nextFieldErrors);
    const firstInvalidField = Object.entries(nextFieldErrors).find(([, message]) => message)?.[0];
    if (firstInvalidField) {
      const firstInput = checkoutForm.elements.namedItem(firstInvalidField);
      if (firstInput instanceof HTMLElement) firstInput.focus();
      return;
    }

    nameField.value = normalizedName;
    phoneField.value = normalizedPhone!;
    addressField.value = normalizedAddress;

    setSaving(true);
    setError("");
    const form = new FormData(checkoutForm);
    const orderId = `BAB-${Date.now().toString(36).toUpperCase()}`;
    let order: StoreOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customer: {
        name: String(form.get("name") ?? ""),
        phone: String(form.get("phone") ?? ""),
        city: String(form.get("city") ?? ""),
        address: String(form.get("address") ?? ""),
        notes: String(form.get("notes") ?? ""),
      },
      paymentMethod: "cash_on_delivery",
      lines: cart.map(({ product, size, color, quantity }) => ({ productId: product.id, name: getProductColorName(product, color), image: getProductColorImage(product, color), price: product.price, size, color, quantity })),
      subtotal: cartTotal,
      shipping: shippingRates[selectedCity] ?? getShippingPrice(selectedCity as (typeof EGYPTIAN_GOVERNORATES)[number]),
      total: cartTotal + (shippingRates[selectedCity] ?? getShippingPrice(selectedCity as (typeof EGYPTIAN_GOVERNORATES)[number])),
    };

    if (isSupabaseConfigured()) {
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber: orderId,
            customer: order.customer,
            lines: order.lines.map(({ productId, size, color, quantity }) => ({ productId, size, color, quantity })),
          }),
        });
        const result = await response.json().catch(() => null) as { error?: string; subtotal?: number; shipping_cost?: number; total?: number; items?: { product_id: string | null; product_name_snapshot: string; product_image_snapshot: string; selected_size: string; selected_color: string; quantity: number; unit_price_snapshot: number }[] } | null;
        if (!response.ok || !result || !result.items) {
          const messages: Record<string, string> = { insufficient_stock: "الكمية المطلوبة غير متوفرة بالمخزون.", product_unavailable: "في منتج من الطلب لم يعد متاحًا. حدّث السلة وحاول مجددًا.", invalid_size: "مقاس غير صالح لأحد المنتجات.", invalid_color: "لون غير صالح لأحد المنتجات.", invalid_governorate: "تعذر تحديد تكلفة الشحن للمحافظة.", invalid_phone: "اكتب رقم موبايل مصري صحيح.", rate_limited: "طلبات كثيرة خلال وقت قصير. حاول بعد دقيقة." };
          throw new Error(messages[result?.error ?? ""] ?? "تعذر تسجيل الطلب في قاعدة بيانات المتجر. راجع إعداد Supabase وحاول مرة أخرى.");
        }
        order = {
          ...order,
          subtotal: Number(result.subtotal),
          shipping: Number(result.shipping_cost),
          total: Number(result.total),
          lines: result.items.map((item) => ({ productId: item.product_id ?? "removed-product", name: item.product_name_snapshot, image: item.product_image_snapshot, size: item.selected_size, color: item.selected_color || undefined, quantity: item.quantity, price: Number(item.unit_price_snapshot) })),
        };
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : "تعذر تسجيل الطلب. حاول مرة أخرى.");
        setSaving(false);
        return;
      }
    }

    try {
      const previous = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) ?? "[]") as StoreOrder[];
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...previous]));
    } catch {
      setError("تعذر حفظ الطلب على هذا الجهاز. تأكد من تفعيل التخزين في المتصفح وحاول تاني.");
      setSaving(false);
      return;
    }

    const whatsappMessage = [
      "طلب جديد من BABABDO",
      `رقم الطلب: ${order.id}`,
      `الاسم: ${order.customer.name}`,
      `رقم الموبايل: ${order.customer.phone}`,
      `المحافظة: ${order.customer.city}`,
      `العنوان: ${order.customer.address}`,
      order.customer.notes ? `ملاحظات التوصيل: ${order.customer.notes}` : "",
      "تفاصيل المنتجات:",
      ...order.lines.map((line) => `• ${line.name} × ${line.quantity}${line.size ? ` | المقاس: ${line.size}` : ""}${line.color ? ` | اللون: ${line.color}` : ""} — EGP ${money(line.price * line.quantity)}`),
      `قيمة المنتجات: EGP ${money(order.subtotal)}`,
      `الشحن: EGP ${money(order.shipping ?? 0)}`,
      `الإجمالي شامل الشحن: EGP ${money(order.total ?? order.subtotal)}`,
      "الدفع عند الاستلام",
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/201123506524?text=${encodeURIComponent(whatsappMessage)}`, "_blank", "noopener,noreferrer");
    clearCart();
    router.push(`/order-confirmation/${orderId}`);
  }

  if (!cart.length) return <main className="mx-auto min-h-[65vh] max-w-3xl px-6 py-16 text-center"><h1 className="text-2xl font-extrabold">مفيش منتجات لإتمام الطلب</h1><p className="mt-2 text-gray-600">أضف منتجات للسلة الأول.</p><Link href="/#products" className="mt-5 inline-flex rounded-full bg-gray-950 px-6 py-3 font-bold text-white hover:brightness-95 transition !text-white">عرض المنتجات</Link></main>;

  return (
    <main className="mx-auto min-h-[65vh] max-w-[1100px] px-6 py-10 max-[640px]:px-4 max-[640px]:py-6" dir="rtl">
      <h1 className="mb-7 text-3xl font-black max-[640px]:text-2xl">إتمام الطلب</h1>
      <form noValidate onSubmit={submitOrder} className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-7 max-[850px]:grid-cols-1">
        <section className="grid gap-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><FiUser />بيانات العميل</h2><div className="grid grid-cols-2 gap-3 max-[550px]:grid-cols-1"><label className="grid gap-1.5 text-sm font-semibold">الاسم بالكامل<input name="name" autoComplete="name" required minLength={3} maxLength={80} aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? "checkout-name-error" : undefined} onChange={() => setFieldErrors((current) => ({ ...current, name: "" }))} className="h-11 rounded-lg border border-gray-300 px-3 font-normal outline-none focus:border-gray-900" />{fieldErrors.name && <span id="checkout-name-error" role="alert" className="mt-1 text-xs font-normal text-red-600">{fieldErrors.name}</span>}</label><label className="grid gap-1.5 text-sm font-semibold">رقم الموبايل<input name="phone" autoComplete="tel" type="tel" inputMode="tel" placeholder="01012345678" required maxLength={20} aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? "checkout-phone-error" : undefined} onChange={() => setFieldErrors((current) => ({ ...current, phone: "" }))} className="h-11 rounded-lg border border-gray-300 px-3 font-normal outline-none focus:border-gray-900" />{fieldErrors.phone && <span id="checkout-phone-error" role="alert" className="mt-1 text-xs font-normal text-red-600">{fieldErrors.phone}</span>}</label></div></div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><FiMapPin />عنوان التوصيل</h2><div className="grid gap-3"><label className="grid gap-1.5 text-sm font-semibold">المحافظة<select name="city" autoComplete="address-level1" required value={selectedCity} aria-invalid={Boolean(fieldErrors.city)} aria-describedby={fieldErrors.city ? "checkout-city-error" : undefined} onChange={(event) => { setSelectedCity(event.target.value); setFieldErrors((current) => ({ ...current, city: "" })); }} className="h-11 cursor-pointer rounded-lg border border-gray-300 bg-white px-3 font-normal outline-none focus:border-gray-900"><option value="" disabled>اختر المحافظة</option>{EGYPTIAN_GOVERNORATES.map((governorate) => <option key={governorate} value={governorate}>{governorate}</option>)}</select>{fieldErrors.city && <span id="checkout-city-error" role="alert" className="mt-1 text-xs font-normal text-red-600">{fieldErrors.city}</span>}</label><label className="grid gap-1.5 text-sm font-semibold">العنوان بالتفصيل<input name="address" autoComplete="street-address" required minLength={8} maxLength={240} aria-invalid={Boolean(fieldErrors.address)} aria-describedby={fieldErrors.address ? "checkout-address-error" : undefined} onChange={() => setFieldErrors((current) => ({ ...current, address: "" }))} className="h-11 rounded-lg border border-gray-300 px-3 font-normal outline-none focus:border-gray-900" />{fieldErrors.address && <span id="checkout-address-error" role="alert" className="mt-1 text-xs font-normal text-red-600">{fieldErrors.address}</span>}</label><label className="grid gap-1.5 text-sm font-semibold">ملاحظات للتوصيل <span className="font-normal text-gray-500">(اختياري)</span><textarea name="notes" rows={3} maxLength={180} className="resize-y rounded-lg border border-gray-300 p-3 font-normal outline-none focus:border-gray-900" /></label></div></div>
          <fieldset className="rounded-2xl border border-gray-200 bg-white p-5"><legend className="px-1 text-lg font-bold">طريقة الدفع</legend><label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-300 p-4"><input type="radio" name="payment" value="cash_on_delivery" defaultChecked className="mt-1 accent-gray-950" /><span><strong className="block">الدفع عند الاستلام</strong><span className="mt-1 block text-xs text-gray-500">ادفع قيمة الطلب عند استلامه.</span></span></label></fieldset>
        </section>
        <aside className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="text-lg font-bold">ملخص الطلب</h2><div className="mt-3 grid gap-3">{cart.map(({ product, size, color, quantity }) => <div key={`${product.id}-${size}-${color ?? ""}`} className="flex items-center gap-3"><div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-gray-100"><Image src={getProductColorImage(product, color)} alt={getProductColorName(product, color)} fill sizes="56px" className="object-contain" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{getProductColorName(product, color)}</p><p className="text-xs text-gray-500">{[size && `مقاس ${size}`, color && `اللون ${color}`, quantity > 1 && `الكمية ${quantity}`].filter(Boolean).join(" · ")}</p></div><span className="text-xs font-bold">EGP {money(product.price * quantity)}</span></div>)}</div><div className="my-4 border-t border-gray-200" /><div className="flex justify-between text-sm"><span>قيمة المنتجات</span><span>EGP {money(cartTotal)}</span></div><div className="mt-3 flex justify-between text-sm"><span>الشحن{selectedCity ? ` · ${selectedCity}` : ""}</span><span>{selectedCity ? `EGP ${money(shippingRates[selectedCity] ?? getShippingPrice(selectedCity as (typeof EGYPTIAN_GOVERNORATES)[number]))}` : "اختر المحافظة"}</span></div><div className="my-4 border-t border-gray-200" /><div className="flex justify-between text-lg font-extrabold"><span>الإجمالي</span><span>EGP {money(cartTotal + (selectedCity ? shippingRates[selectedCity] ?? getShippingPrice(selectedCity as (typeof EGYPTIAN_GOVERNORATES)[number]) : 0))}</span></div><button disabled={saving} className="cursor-pointer mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gray-950 font-bold text-white transition hover:bg-gray-700 disabled:opacity-50 hover:brightness-95 !text-white"><FiPhone />{saving ? "جاري حفظ الطلب..." : "تأكيد الطلب عند الاستلام"}</button>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<p className="mt-3 text-center text-[11px] text-gray-500">سيتم إرسال بيانات الطلب للمتجر لمراجعتها وتأكيد التوصيل.</p></aside>
      </form>
    </main>
  );
}
