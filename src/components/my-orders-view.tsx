"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FiPackage } from "react-icons/fi";
import { ORDER_STATUS_CLASSES, ORDER_STATUS_LABELS, ORDERS_STORAGE_KEY, type OrderStatus, type StoreOrder } from "../data/orders";
import ColorSwatch from "./color-swatch";

const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);

export default function MyOrdersView() {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setOrders(JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) ?? "[]") as StoreOrder[]);
      } catch {
        setOrders([]);
      } finally {
        setLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded || !orders.length) return;
    let active = true;
    const refreshStatuses = async () => {
      try {
        const response = await fetch("/api/orders/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ orders: orders.map((order) => ({ orderNumber: order.id, phone: order.customer.phone })) }),
        });
        if (!response.ok) return;
        const result = await response.json() as { statuses?: { order_number: string; status: OrderStatus }[] };
        if (!active || !Array.isArray(result.statuses)) return;
        const statuses = new Map(result.statuses.map((item) => [item.order_number, item.status]));
        setOrders((current) => {
          let changed = false;
          const next = current.map((order) => {
            const status = statuses.get(order.id);
            if (!status || order.status === status) return order;
            changed = true;
            return { ...order, status };
          });
          if (changed) localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
          return changed ? next : current;
        });
      } catch {
        // Keep the locally saved order list visible if status lookup is temporarily unavailable.
      }
    };
    void refreshStatuses();
    const interval = window.setInterval(refreshStatuses, 10000);
    return () => { active = false; window.clearInterval(interval); };
  }, [loaded, orders]);

  return (
    <main
      className="mx-auto min-h-[60vh] max-w-[1000px] px-6 py-10 max-[640px]:px-4 max-[640px]:py-6"
      dir="rtl"
    >
      <h1 className="text-3xl font-black max-[640px]:text-2xl">طلباتي</h1>
      <p className="mt-2 text-sm text-gray-600">
        طلبات محفوظة على هذا المتصفح.
      </p>
      {!loaded ? (
        <p className="mt-8 text-gray-500">جاري تحميل الطلبات...</p>
      ) : orders.length ? (
        <div className="mt-6 grid gap-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-500">رقم الطلب</p>
                  <h2 className="mt-1 text-lg font-extrabold">{order.id}</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString("ar-EG")}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${ORDER_STATUS_CLASSES[order.status ?? "pending"]}`}>
                  {ORDER_STATUS_LABELS[order.status ?? "pending"]}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {order.lines.map((line) => (
                  <div
                    key={`${line.productId}-${line.size}-${line.color ?? ""}`}
                    className="flex items-center gap-2 rounded-xl bg-gray-50 p-2"
                  >
                    <div className="relative size-12 overflow-hidden rounded-lg bg-gray-100">
                      <Image
                        src={line.image}
                        alt={line.name}
                        fill
                        unoptimized
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                    <div>
                      <p className="max-w-40 truncate text-xs font-bold">
                        {line.name}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        <span className="flex items-center gap-2">{line.size && `مقاس ${line.size}`}<ColorSwatch color={line.color}/>{`${line.quantity} قطعة`}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                <span className="text-sm text-gray-600">
                  الدفع عند الاستلام · EGP {money(order.total ?? order.subtotal)}{order.total === null ? " قبل الشحن" : " شامل الشحن"}
                </span>
                <Link
                  href={`/order-confirmation/${order.id}`}
                  className="text-sm font-bold underline"
                >
                  عرض التفاصيل
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-gray-100 px-5 py-14 text-center">
          <FiPackage className="mx-auto size-11 text-gray-400" />
          <h2 className="mt-3 text-lg font-bold">لسه مفيش طلبات</h2>
          <p className="mt-1 text-sm text-gray-600">
            طلباتك هتظهر هنا بعد إتمام الشراء.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-full bg-gray-950 px-6 py-3 text-sm font-bold text-white hover:brightness-95 transition !text-white"
          >
            تصفح المنتجات
          </Link>
        </div>
      )}
    </main>
  );
}
