"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FiCheckCircle, FiPackage, FiPhone } from "react-icons/fi";
import { ORDERS_STORAGE_KEY, type StoreOrder } from "../data/orders";
import { getWhatsAppOrderUrl } from "../data/whatsapp-order";


const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);

export default function OrderConfirmationView({
  orderId,
}: {
  orderId: string;
}) {
  const [order, setOrder] = useState<StoreOrder | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = JSON.parse(
          localStorage.getItem(ORDERS_STORAGE_KEY) ?? "[]",
        ) as StoreOrder[];
        setOrder(saved.find((item) => item.id === orderId) ?? null);
      } catch {
        setOrder(null);
      } finally {
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, [orderId]);

  if (!loaded)
    return (
      <main className="min-h-[60vh] px-6 py-16 text-center text-gray-500">
        جاري تحميل بيانات الطلب...
      </main>
    );
  if (!order)
    return (
      <main className="mx-auto min-h-[60vh] max-w-xl px-6 py-16 text-center">
        <h1 className="text-2xl font-extrabold">مش لاقيين الطلب ده</h1>
        <p className="mt-2 text-gray-600">
          الطلبات محفوظة على نفس المتصفح اللي اتعملت منه.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-full bg-gray-950 px-6 py-3 font-bold text-white hover:brightness-95 transition !text-white"
        >
          ارجع للمنتجات
        </Link>
      </main>
    );

  return (
    <main
      className="mx-auto min-h-[65vh] max-w-3xl px-6 py-10 max-[640px]:px-4 max-[640px]:py-6"
      dir="rtl"
    >
      <section className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm max-[640px]:p-4">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-green-100 text-green-800">
          <FiCheckCircle className="size-9" />
        </div>
        <h1 className="mt-4 text-2xl font-black">اتحفظ طلبك بنجاح</h1>
        <p className="mt-2 text-sm text-gray-600">رقم الطلب</p>
        <p className="mt-1 text-xl font-extrabold tracking-widest">
          {order.id}
        </p>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600">
          تم حفظ الطلب. افتح واتساب لإرسال بيانات العميل والعنوان وتفاصيل المنتجات للمتجر.
        </p>
      </section>
      <a
        href={getWhatsAppOrderUrl(order)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-green-700 font-bold text-white transition hover:bg-green-800"
      >
        <FiPhone />
        إرسال تفاصيل الطلب على واتساب
      </a>
      <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="flex items-center gap-2 font-bold">
          <FiPackage />
          تفاصيل الطلب
        </h2>
        <div className="mt-3 divide-y divide-gray-100">
          {order.lines.map((line) => (
            <div
              key={`${line.productId}-${line.size}-${line.color ?? ""}`}
              className="flex items-center gap-3 py-3"
            >
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                <Image
                  src={line.image}
                  alt={line.name}
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{line.name}</p>
                <p className="text-xs text-gray-500">
                  {[line.size && `مقاس ${line.size}`, line.color && `لون ${line.color}`, `الكمية ${line.quantity}`].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span className="text-sm font-semibold">
                EGP {money(line.price * line.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 border-t border-gray-200 pt-4">
          <div className="flex justify-between text-sm">
            <span>قيمة المنتجات</span>
            <span>EGP {money(order.subtotal)}</span>
          </div>
          <div className="mt-2 flex justify-between text-sm">
            <span>التوصيل</span>
            <span>{order.shipping === 0 ? "مجاني" : "يؤكد قبل التوصيل"}</span>
          </div>
          <div className="mt-3 flex justify-between text-lg font-extrabold">
            <span>الدفع</span>
            <span>عند الاستلام</span>
          </div>
        </div>
      </section>
      <section className="mt-5 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="font-bold">بيانات التوصيل</h2>
        <p className="mt-2 text-sm">
          {order.customer.name} · {order.customer.phone}
        </p>
        <p className="mt-1 text-sm text-gray-600">
          {order.customer.city} — {order.customer.address}
        </p>
      </section>
      <Link
        href="/products"
        className="mt-6 flex h-12 items-center justify-center rounded-full bg-gray-950 font-bold text-white hover:bg-gray-700 !text-white"
      >
        كمّل تسوق
      </Link>
    </main>
  );
}
