import Link from "next/link";
import { FiActivity, FiBox, FiEye, FiPackage, FiShoppingBag, FiTrendingUp, FiUsers } from "react-icons/fi";
import { PageHeading, StatCard, adminCard, formatDate, formatMoney, OrderStatusBadge } from "../../../components/admin-ui";
import { requireAdmin } from "../../../lib/auth/admin";

export const dynamic = "force-dynamic";

type Overview = {
  totals: { visits: number; orders: number; delivered_orders: number; delivered_revenue: number; pending_orders: number; products: number; customers: number };
  statuses: Record<string, number>;
  daily: { date: string; visits: number; orders: number; revenue: number }[];
  recent_orders: { id: string; order_number: string; customer_name: string; total: number; status: string; created_at: string }[];
  best_sellers: { name: string; quantity: number; revenue: number }[];
  most_viewed: { product_id: string; views: number }[];
};
type DashboardMetrics = { unique_visitors: number; active_customers_30d: number; new_customers_month: number; repeat_customers: number; delivered_net_revenue: number };

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdmin();
  const [{ data, error }, { data: metricsData, error: metricsError }] = await Promise.all([
    supabase.rpc("admin_dashboard_overview"),
    supabase.rpc("admin_dashboard_metrics"),
  ]);
  const overview = data as Overview | null;
  const metrics = metricsData as DashboardMetrics | null;
  return <div dir="rtl">
    <PageHeading title="نظرة عامة" description="أداء BABABDO من بيانات المتجر المسجلة." action={<span className="rounded-full border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-500">آخر 14 يومًا · بيانات فعلية</span>} />
    {error || metricsError || !overview || !metrics ? <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950"><strong>لوحة الأرقام لم تُجهز بعد.</strong><p>شغّل migrations لوحة الإدارة والتحليلات في Supabase، ثم استورد كتالوج المنتجات.</p><p className="mt-1 text-xs text-amber-800">{error?.message ?? metricsError?.message ?? "تعذر تحميل ملخص المتجر."}</p></div> : <>
      <div className="grid grid-cols-4 gap-3 max-[1000px]:grid-cols-3 max-[650px]:grid-cols-2">
        <StatCard label="الزوار الفريدون" value={metrics.unique_visitors.toLocaleString("en-EG")} detail={`${overview.totals.visits.toLocaleString("en-EG")} مشاهدة صفحة · دون بيانات شخصية`} icon={<FiEye/>} />
        <StatCard label="إجمالي الطلبات" value={overview.totals.orders.toLocaleString("en-EG")} detail={`${overview.totals.delivered_orders} تم تسليمها`} icon={<FiShoppingBag/>} tone="blue" />
        <StatCard label="إجمالي التحصيل" value={formatMoney(overview.totals.delivered_revenue)} detail="يشمل الشحن · الطلبات المسلمة" icon={<FiActivity/>} tone="green" />
        <StatCard label="صافي المبيعات" value={formatMoney(metrics.delivered_net_revenue)} detail="قيمة المنتجات دون الشحن" icon={<FiTrendingUp/>} tone="green" />
        <StatCard label="طلبات جديدة" value={overview.totals.pending_orders.toLocaleString("en-EG")} detail="بانتظار متابعة المتجر" icon={<FiPackage/>} tone="amber" />
        <StatCard label="المنتجات النشطة" value={overview.totals.products.toLocaleString("en-EG")} detail="المعروضة في المتجر" icon={<FiBox/>} />
        <StatCard label="العملاء" value={overview.totals.customers.toLocaleString("en-EG")} detail={`${metrics.active_customers_30d} نشط · ${metrics.new_customers_month} جديد هذا الشهر`} icon={<FiUsers/>} />
        <StatCard label="عملاء متكررون" value={metrics.repeat_customers.toLocaleString("en-EG")} detail="أتموا أكثر من طلب غير ملغي" icon={<FiUsers/>} tone="blue" />
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)] gap-4 max-[950px]:grid-cols-1">
        <section className={adminCard}><div className="mb-5 flex items-center justify-between"><div><h3 className="font-extrabold">زيارات وطلبات المتجر</h3><p className="mt-1 text-xs text-gray-500">التغير اليومي خلال آخر 14 يومًا</p></div><FiActivity className="text-xl text-gray-500"/></div>
          {overview.daily.every((day) => !day.visits && !day.orders) ? <div className="grid h-52 place-items-center text-sm text-gray-400">لا توجد زيارات أو طلبات مسجلة في هذه الفترة.</div> : <div className="h-56 w-full"><svg viewBox="0 0 700 220" preserveAspectRatio="none" className="h-full w-full" role="img" aria-label="رسم الزيارات والطلبات خلال آخر 14 يومًا"><defs><linearGradient id="visitFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#171717" stopOpacity=".2"/><stop offset="1" stopColor="#171717" stopOpacity="0"/></linearGradient></defs>{[0,1,2,3,4].map((index)=><line key={index} x1="35" x2="690" y1={18+index*45} y2={18+index*45} stroke="#e5e7eb" strokeDasharray="4 6"/>)}<path d={chartPath(overview.daily.map((d)=>d.visits),35,18,655,180)} fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><path d={chartPath(overview.daily.map((d)=>d.orders),35,18,655,180)} fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeDasharray="7 5" strokeLinecap="round" strokeLinejoin="round"/></svg><div className="mt-2 flex justify-between text-[10px] text-gray-400"><span>{overview.daily[0]?.date}</span><span>الزيارات — الطلبات</span><span>{overview.daily.at(-1)?.date}</span></div></div>}
        </section>
        <section className={adminCard}><div className="mb-4 flex items-center justify-between"><div><h3 className="font-extrabold">حالة الطلبات</h3><p className="mt-1 text-xs text-gray-500">التوزيع الحالي</p></div><Link href="/admin/dashboard/orders" className="text-xs font-bold underline">عرض الطلبات</Link></div><div className="grid gap-3">{[["pending","طلب جديد"],["processing","قيد التجهيز"],["shipped","تم الشحن"],["delivered","تم التسليم"],["cancelled","ملغي"]].map(([key,label])=><div key={key} className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5"><span className="text-sm font-semibold">{label}</span><span className="flex items-center gap-2"><OrderStatusBadge status={key}/><b className="min-w-5 text-left">{overview.statuses[key] ?? 0}</b></span></div>)}</div></section>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 max-[850px]:grid-cols-1">
        <section className={adminCard}><div className="mb-4 flex items-center justify-between"><h3 className="font-extrabold">أحدث الطلبات</h3><Link className="text-xs font-bold underline" href="/admin/dashboard/orders">عرض الكل</Link></div>{overview.recent_orders.length ? <div className="grid gap-2">{overview.recent_orders.map((order)=><Link key={order.order_number} href={`/admin/dashboard/orders/${order.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 p-3 transition hover:bg-gray-50"><div><b className="block text-sm">{order.order_number}</b><span className="text-xs text-gray-500">{order.customer_name} · {formatDate(order.created_at)}</span></div><div className="flex items-center gap-3"><b className="text-xs">{formatMoney(order.total)}</b><OrderStatusBadge status={order.status}/></div></Link>)}</div> : <p className="py-8 text-center text-sm text-gray-400">لا توجد طلبات حتى الآن.</p>}</section>
        <section className={adminCard}><div className="mb-4 flex items-center justify-between"><h3 className="font-extrabold">الأكثر مبيعًا</h3><Link className="text-xs font-bold underline" href="/admin/dashboard/products">إدارة المنتجات</Link></div>{overview.best_sellers.length ? <div className="grid gap-3">{overview.best_sellers.map((item,index)=><div key={item.name} className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-lg bg-gray-100 text-xs font-black">{index+1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{item.name}</p><p className="mt-0.5 text-xs text-gray-500">{item.quantity} قطعة</p></div><b className="text-xs">{formatMoney(item.revenue)}</b></div>)}</div> : <p className="py-8 text-center text-sm leading-6 text-gray-400">ستظهر المنتجات بعد تسجيل طلبات تم تسليمها.</p>}</section>
      </div>
    </>}
  </div>;
}

function chartPath(values: number[], x: number, y: number, width: number, height: number) {
  const max = Math.max(...values, 1);
  return values.map((value,index)=>`${index ? "L" : "M"}${x + (values.length <= 1 ? width/2 : index*width/(values.length-1))},${y+height-(value/max)*(height-12)}`).join(" ");
}
