"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FiMapPin, FiPhone, FiUser } from "react-icons/fi";
import { ORDERS_STORAGE_KEY, type StoreOrder } from "../data/orders";
import { getProductColorImage, getProductColorName } from "../data/store-data";
import { useStore } from "./store-provider";

const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);

export default function CheckoutPageView() {
  const router = useRouter();
  const { cart, cartTotal, clearCart } = useStore();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart.length) return;
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const orderId = `BAB-${Date.now().toString(36).toUpperCase()}`;
    const order: StoreOrder = {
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
      shipping: cartTotal >= 999 ? 0 : null,
      total: cartTotal >= 999 ? cartTotal : null,
    };

    try {
      const previous = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) ?? "[]") as StoreOrder[];
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...previous]));
      await fetch("/api/orders/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: order.id, customer: order.customer, lines: order.lines.map(({ productId, size, color, quantity }) => ({ productId, size, color, quantity })) }),
      }).catch(() => undefined);
      clearCart();
      router.push(`/order-confirmation/${orderId}`);
    } catch {
      setError("تعذر حفظ الطلب على هذا الجهاز. تأكد من تفعيل التخزين في المتصفح وحاول تاني.");
      setSaving(false);
    }
  }

  if (!cart.length) return <main className="mx-auto min-h-[65vh] max-w-3xl px-6 py-16 text-center"><h1 className="text-2xl font-extrabold">مفيش منتجات لإتمام الطلب</h1><p className="mt-2 text-gray-600">أضف منتجات للسلة الأول.</p><Link href="/#products" className="mt-5 inline-flex rounded-full bg-gray-950 px-6 py-3 font-bold text-white hover:brightness-95 transition !text-white">عرض المنتجات</Link></main>;

  return (
    <main className="mx-auto min-h-[65vh] max-w-[1100px] px-6 py-10 max-[640px]:px-4 max-[640px]:py-6" dir="rtl">
      <h1 className="mb-7 text-3xl font-black max-[640px]:text-2xl">إتمام الطلب</h1>
      <form onSubmit={submitOrder} className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-7 max-[850px]:grid-cols-1">
        <section className="grid gap-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><FiUser />بيانات العميل</h2><div className="grid grid-cols-2 gap-3 max-[550px]:grid-cols-1"><label className="grid gap-1.5 text-sm font-semibold">الاسم بالكامل<input name="name" autoComplete="name" required minLength={3} className="h-11 rounded-lg border border-gray-300 px-3 font-normal outline-none focus:border-gray-900" /></label><label className="grid gap-1.5 text-sm font-semibold">رقم الموبايل<input name="phone" autoComplete="tel" type="tel" required pattern="[+0-9 ()-]{8,18}" className="h-11 rounded-lg border border-gray-300 px-3 font-normal outline-none focus:border-gray-900" /></label></div></div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><FiMapPin />عنوان التوصيل</h2><div className="grid gap-3"><label className="grid gap-1.5 text-sm font-semibold">المحافظة / المدينة<input name="city" autoComplete="address-level1" required className="h-11 rounded-lg border border-gray-300 px-3 font-normal outline-none focus:border-gray-900" /></label><label className="grid gap-1.5 text-sm font-semibold">العنوان بالتفصيل<input name="address" autoComplete="street-address" required minLength={8} className="h-11 rounded-lg border border-gray-300 px-3 font-normal outline-none focus:border-gray-900" /></label><label className="grid gap-1.5 text-sm font-semibold">ملاحظات للتوصيل <span className="font-normal text-gray-500">(اختياري)</span><textarea name="notes" rows={3} className="resize-y rounded-lg border border-gray-300 p-3 font-normal outline-none focus:border-gray-900" /></label></div></div>
          <fieldset className="rounded-2xl border border-gray-200 bg-white p-5"><legend className="px-1 text-lg font-bold">طريقة الدفع</legend><label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-300 p-4"><input type="radio" name="payment" value="cash_on_delivery" defaultChecked className="mt-1 accent-gray-950" /><span><strong className="block">الدفع عند الاستلام</strong><span className="mt-1 block text-xs text-gray-500">ادفع قيمة الطلب عند استلامه.</span></span></label></fieldset>
        </section>
        <aside className="rounded-2xl border border-gray-200 bg-white p-5"><h2 className="text-lg font-bold">ملخص الطلب</h2><div className="mt-3 grid gap-3">{cart.map(({ product, size, color, quantity }) => <div key={`${product.id}-${size}-${color ?? ""}`} className="flex items-center gap-3"><div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-gray-100"><Image src={getProductColorImage(product, color)} alt={getProductColorName(product, color)} fill sizes="56px" className="object-contain" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{getProductColorName(product, color)}</p><p className="text-xs text-gray-500">{[size && `مقاس ${size}`, color && `اللون ${color}`, quantity > 1 && `الكمية ${quantity}`].filter(Boolean).join(" · ")}</p></div><span className="text-xs font-bold">EGP {money(product.price * quantity)}</span></div>)}</div><div className="my-4 border-t border-gray-200" /><div className="flex justify-between text-sm"><span>قيمة المنتجات</span><span>EGP {money(cartTotal)}</span></div><div className="mt-2 flex justify-between text-sm"><span>الشحن</span><span>{cartTotal >= 999 ? "مجاني" : "يؤكد بعد مراجعة العنوان"}</span></div><div className="my-4 border-t border-gray-200" /><div className="flex justify-between text-lg font-extrabold"><span>الإجمالي الحالي</span><span>EGP {money(cartTotal)}</span></div><p className="mt-2 text-xs leading-5 text-gray-500">الشحن مجاني للطلبات من 999 جنيه. تكلفة التوصيل للطلبات الأقل ستظهر بعد تأكيد العنوان.</p><button disabled={saving} className="cursor-pointer mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gray-950 font-bold text-white transition hover:bg-gray-700 disabled:opacity-50 hover:brightness-95 !text-white"><FiPhone />{saving ? "جاري حفظ الطلب..." : "تأكيد الطلب عند الاستلام"}</button>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}<p className="mt-3 text-center text-[11px] text-gray-500">سيتم إرسال بيانات الطلب للمتجر لمراجعتها وتأكيد التوصيل.</p></aside>
      </form>
    </main>
  );
}
