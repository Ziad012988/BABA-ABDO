import type { ReactNode } from "react";

export const adminCard = "rounded-2xl border border-black/[0.07] bg-white p-5 shadow-[0_3px_14px_rgba(0,0,0,.035)]";
export const adminInput = "h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-gray-600 focus:ring-2 focus:ring-gray-900/10";
export const adminButton = "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#111] px-4 text-sm font-bold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50";
export const adminSecondaryButton = "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50";

export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-2xl font-black max-[640px]:text-xl">{title}</h2><p className="mt-1 text-sm text-gray-500">{description}</p></div>{action}</div>;
}

export function StatCard({ label, value, detail, icon, tone = "dark" }: { label: string; value: string; detail?: string; icon: ReactNode; tone?: "dark" | "green" | "amber" | "blue" }) {
  const tones = { dark: "bg-gray-100 text-gray-950", green: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-800", blue: "bg-blue-50 text-blue-700" };
  return <article className={adminCard}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold text-gray-500">{label}</p><p className="mt-2 truncate text-2xl font-black tracking-tight max-[640px]:text-xl">{value}</p>{detail && <p className="mt-1 text-[11px] text-gray-500">{detail}</p>}</div><span className={`grid size-10 shrink-0 place-items-center rounded-xl text-lg ${tones[tone]}`}>{icon}</span></div></article>;
}

export function EmptyState({ title, description, action, icon }: { title: string; description: string; action?: ReactNode; icon?: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-14 text-center">{icon&&<div className="mb-3 flex justify-center text-2xl text-gray-400">{icon}</div>}<h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-gray-500">{description}</p>{action && <div className="mt-5 flex justify-center">{action}</div>}</div>;
}

export function ErrorNotice({ message }: { message: string }) {
  return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800">{message}</div>;
}

const statusLabel: Record<string, string> = { pending: "طلب جديد", processing: "قيد التجهيز", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي" };
const statusStyle: Record<string, string> = { pending: "bg-amber-100 text-amber-900", processing: "bg-blue-100 text-blue-900", shipped: "bg-violet-100 text-violet-900", delivered: "bg-emerald-100 text-emerald-900", cancelled: "bg-red-100 text-red-900" };
export function OrderStatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle[status] ?? "bg-gray-100 text-gray-700"}`}>{statusLabel[status] ?? status}</span>;
}

export function DataTable({ headers, children, empty }: { headers: string[]; children: ReactNode; empty?: ReactNode }) {
  return <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[740px] border-collapse text-right text-sm"><thead className="bg-gray-50 text-xs text-gray-500"><tr>{headers.map((header) => <th key={header} className="px-4 py-3 font-bold">{header}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{children}</tbody></table></div>{empty}</div>;
}

export function AdminLoading({ label = "جارٍ تحميل البيانات..." }: { label?: string }) {
  return <div role="status" className={`${adminCard} grid min-h-40 place-items-center text-sm text-gray-500`}>{label}</div>;
}

export function formatMoney(value: number | string | null | undefined) {
  return `EGP ${new Intl.NumberFormat("en-EG", { maximumFractionDigits: 0 }).format(Number(value ?? 0))}`;
}

export function formatDate(value: string) {
  return new Date(value).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
}
