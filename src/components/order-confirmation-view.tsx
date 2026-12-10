"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FiCheckCircle, FiPackage } from "react-icons/fi";
import { ORDER_STATUS_CLASSES, ORDER_STATUS_LABELS, ORDERS_STORAGE_KEY, type OrderStatus, type StoreOrder } from "../data/orders";
import { trackMetaEvent } from "../lib/meta-pixel";
import ColorSwatch from "./color-swatch";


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

  useEffect(() => {
    if (!order) return;
    const purchaseKey = `bababdo-meta-purchase-${order.id}`;
    try {
      if (localStorage.getItem(purchaseKey)) return;
      trackMetaEvent("Purchase", {
        content_ids: [...new Set(order.lines.map((line) => line.productId))],
        content_type: "product",
        currency: "EGP",
        num_items: order.lines.reduce((sum, line) => sum + line.quantity, 0),
        order_id: order.id,
        value: Number(order.total ?? order.subtotal ?? 0),
      });
      localStorage.setItem(purchaseKey, "1");
    } catch {
      // Tracking is optional; order confirmation must work even if browser storage is disabled.
    }
  }, [order]);

  useEffect(() => {
    if (!order) return;
    let active = true;
    const refreshStatus = async () => {
      try {
        const response = await fetch("/api/orders/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ orders: [{ orderNumber: order.id, phone: order.customer.phone }] }),
        });
        if (!response.ok) return;
        const result = await response.json() as { statuses?: { order_number: string; status: OrderStatus }[] };
        const status = result.statuses?.find((item) => item.order_number === order.id)?.status;
        if (!active || !status || status === order.status) return;
        const updated = { ...order, status };
        setOrder(updated);
        const saved = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) ?? "[]") as StoreOrder[];
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(saved.map((item) => item.id === order.id ? updated : item)));
      } catch {
        // Keep the confirmation visible if status lookup is temporarily unavailable.
      }
    };
    void refreshStatus();
    const interval = window.setInterval(refreshStatus, 10000);
    return () => { active = false; window.clearInterval(interval); };
  }, [order]);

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
          طلبك اتسجل في المتجر. تقدر تتابع حالته من صفحة طلباتي.
        </p>
        <span className={`mt-4 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${ORDER_STATUS_CLASSES[order.status ?? "pending"]}`}>
          {ORDER_STATUS_LABELS[order.status ?? "pending"]}
        </span>
      </section>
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
                  unoptimized
                  sizes="56px"
                  className="object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{line.name}</p>
                <p className="text-xs text-gray-500">
                  <span className="flex items-center gap-2">{line.size && `مقاس ${line.size}`}<ColorSwatch color={line.color}/>{`الكمية ${line.quantity}`}</span>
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
            <span>{order.shipping === null ? "يؤكد قبل التوصيل" : `EGP ${money(order.shipping)}`}</span>
          </div>
          {order.total !== null && <div className="mt-2 flex justify-between text-lg font-extrabold"><span>الإجمالي</span><span>EGP {money(order.total)}</span></div>}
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
