"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FiBarChart2, FiBox, FiChevronLeft, FiGrid, FiLogOut, FiMenu, FiPackage, FiSettings, FiShoppingBag, FiUsers, FiX } from "react-icons/fi";
import { logoutAdmin } from "../lib/auth/actions";

const navigation = [
  { href: "/admin/dashboard", label: "نظرة عامة", icon: FiGrid, exact: true },
  { href: "/admin/dashboard/products", label: "المنتجات", icon: FiBox },
  { href: "/admin/dashboard/orders", label: "الطلبات", icon: FiPackage },
  { href: "/admin/dashboard/customers", label: "العملاء", icon: FiUsers },
  { href: "/admin/dashboard/categories", label: "الأقسام", icon: FiGrid },
  { href: "/admin/dashboard/analytics", label: "التحليلات", icon: FiBarChart2 },
  { href: "/admin/dashboard/settings", label: "الإعدادات", icon: FiSettings },
];

const titleByPath = [
  ...navigation.map(({ href, label }) => [href, label] as const),
  ["/admin/dashboard/products/add", "إضافة منتج"],
] as const;

export default function AdminShell({ children, admin }: { children: ReactNode; admin: { display_name: string; email: string } }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const title = [...titleByPath].sort(([a], [b]) => b.length - a.length).find(([href]) => pathname === href || pathname.startsWith(`${href}/`))?.[1] ?? "إدارة المتجر";
  return (
    <div dir="rtl" className="min-h-screen bg-[#f1f1f0] text-[#171717]">
      {menuOpen && <button aria-label="إغلاق القائمة" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 cursor-pointer bg-black/55 lg:hidden" />}
      <aside className={`fixed inset-y-0 right-0 z-50 flex w-[250px] flex-col bg-[#111] px-4 py-5 text-white transition-transform duration-200 lg:translate-x-0 ${menuOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}`}>
        <Link href="/admin/dashboard" className="mx-auto flex flex-col items-center gap-2 rounded-xl px-4 py-3" onClick={() => setMenuOpen(false)}>
          <Image src="/bababdo-navbar-logo.png" width={155} height={54} alt="BABABDO" className="h-auto w-[145px] object-contain brightness-0 invert" priority />
          <span className="text-[11px] text-white/60">لوحة إدارة المتجر</span>
        </Link>
        <nav className="mt-7 grid gap-1.5">
          {navigation.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
            return <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${active ? "bg-white/15 text-white shadow-inner" : "text-white/70 hover:bg-white/10 hover:text-white"}`}><Icon className="size-[18px]" />{label}{active && <FiChevronLeft className="mr-auto size-4" />}</Link>;
          })}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <Image src="/bababdo-navbar-logo.png" width={140} height={45} alt="BABABDO" className="mx-auto h-auto w-[128px] object-contain brightness-0 invert" />
          <p className="mt-2 text-center text-[11px] text-white/60">Wear Your Style</p>
        </div>
        <form action={logoutAdmin} className="mt-3"><button className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"><FiLogOut className="size-[18px]" />تسجيل الخروج</button></form>
      </aside>
      <div className="min-h-screen lg:mr-[250px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center gap-4 border-b border-black/5 bg-white/90 px-5 backdrop-blur-xl max-[640px]:px-3">
          <button onClick={() => setMenuOpen((value) => !value)} aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-gray-200 bg-white text-gray-800 lg:hidden">{menuOpen ? <FiX /> : <FiMenu />}</button>
          <div className="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
            <div className="relative w-full max-w-[420px]"><input aria-label="بحث" placeholder="ابحث هنا..." className="h-10 w-full rounded-full border-0 bg-gray-100 px-4 text-sm outline-none transition focus:ring-2 focus:ring-gray-300" /></div>
          </div>
          <h1 className="mr-auto text-lg font-extrabold lg:mr-0">{title}</h1>
          <Link href="/admin/dashboard/orders?status=pending" aria-label="الطلبات الجديدة" className="relative grid size-10 place-items-center rounded-full text-lg transition hover:bg-gray-100"><FiShoppingBag /><span className="absolute right-2 top-2 size-2 rounded-full bg-red-500 ring-2 ring-white" /></Link>
          <div className="flex items-center gap-2 border-r border-gray-200 pr-3"><span className="grid size-9 place-items-center rounded-full bg-gray-900 text-sm font-bold text-white">{admin.display_name.trim().charAt(0) || "B"}</span><div className="hidden min-w-0 sm:block"><p className="max-w-36 truncate text-xs font-bold">{admin.display_name}</p><p className="text-[10px] text-gray-500">مدير المتجر</p></div></div>
          <span className="hidden rounded-lg border border-gray-200 px-2 py-1 text-[11px] font-bold text-gray-500 xl:inline">AR</span>
        </header>
        <main className="mx-auto w-full max-w-[1550px] p-6 max-[640px]:p-4">{children}</main>
      </div>
    </div>
  );
}
