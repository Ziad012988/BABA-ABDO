"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiBell, FiX } from "react-icons/fi";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

type AlertItem = { id: string; title: string; description: string; count: number; href: string; tone: "amber" | "red" | "blue" };

const toneClass = {
  amber: "border-amber-200 bg-amber-50 text-amber-950",
  red: "border-red-200 bg-red-50 text-red-950",
  blue: "border-blue-200 bg-blue-50 text-blue-950",
};

export default function AdminAlertCenter() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [open, setOpen] = useState(false);
  const [seenOrders, setSeenOrders] = useState(0);
  const orderAlert = alerts.find((alert) => alert.id === "orders");
  const orderCount = orderAlert?.count ?? 0;
  const unreadOrders = Math.max(0, orderCount - seenOrders);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem("admin-seen-pending-orders") ?? "0");
    if (Number.isFinite(saved)) setSeenOrders(saved);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/admin/overview-alerts", { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json() as { alerts?: AlertItem[] };
        if (active && Array.isArray(result.alerts)) setAlerts(result.alerts);
      } catch {
        // Keep the last alert state if the dashboard API is temporarily unavailable.
      }
    };
    void load();
    const interval = window.setInterval(load, 60000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-label={`تنبيهات المتجر، ${unreadOrders} طلب جديد`} aria-expanded={open} className="relative grid size-10 cursor-pointer place-items-center rounded-full text-lg transition hover:bg-gray-100">
        <FiBell />
        {unreadOrders > 0 && <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unreadOrders > 99 ? "99+" : unreadOrders}</span>}
      </button>
      {open && <section role="dialog" aria-label="تنبيهات المتجر" className="absolute left-0 top-12 z-[70] w-[min(340px,calc(100vw-24px))] rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl">
        <header className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-extrabold">تنبيهات المتجر</h2><p className="mt-0.5 text-[11px] text-gray-500">تتحدث تلقائيًا كل دقيقة</p></div><button type="button" onClick={() => setOpen(false)} aria-label="إغلاق التنبيهات" className="grid size-8 cursor-pointer place-items-center rounded-full hover:bg-gray-100"><FiX /></button></header>
        {alerts.length ? <Swiper modules={[Autoplay, Pagination]} slidesPerView={1} spaceBetween={10} pagination={{ clickable: true }} autoplay={alerts.length > 1 ? { delay: 4500, disableOnInteraction: false } : false} loop={alerts.length > 1} className="admin-alert-swiper !pb-9">
          {alerts.map((alert) => <SwiperSlide key={alert.id}><Link href={alert.href} onClick={() => { if (alert.id === "orders") { setSeenOrders(alert.count); window.localStorage.setItem("admin-seen-pending-orders", String(alert.count)); } setOpen(false); }} className={`block min-h-28 rounded-xl border p-4 transition hover:brightness-[.98] ${toneClass[alert.tone]}`}><div className="flex items-center justify-between gap-3"><strong className="text-sm">{alert.title}</strong><span className="grid size-8 place-items-center rounded-lg bg-white/80 text-lg font-black">{alert.count.toLocaleString("en-EG")}</span></div><p className="mt-2 text-xs leading-5 opacity-75">{alert.description}</p><span className="mt-3 inline-flex text-xs font-bold underline">عرض التفاصيل</span></Link></SwiperSlide>)}
        </Swiper> : <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">لا توجد تنبيهات حاليًا.</div>}
      </section>}
    </div>
  );
}
