import { NextResponse } from "next/server";
import { requireAdminApi } from "../../../../lib/auth/admin";

export const dynamic = "force-dynamic";

type Overview = { totals: { pending_orders: number } };
type Metrics = { out_of_stock_products: number; low_stock_products: number; new_customers_month: number };

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const [{ data: overviewData, error: overviewError }, { data: metricsData, error: metricsError }] = await Promise.all([
    session.supabase.rpc("admin_dashboard_overview"),
    session.supabase.rpc("admin_dashboard_metrics"),
  ]);
  if (overviewError || metricsError || !overviewData || !metricsData) {
    return NextResponse.json({ error: "alerts_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const overview = overviewData as Overview;
  const metrics = metricsData as Metrics;
  const alerts = [
    { id: "orders", title: "طلبات جديدة", description: "طلبات تحتاج لمراجعة المتجر.", count: overview.totals.pending_orders, href: "/admin/dashboard/orders?status=pending", tone: "amber" },
    { id: "out-of-stock", title: "منتجات نفد مخزونها", description: "منتجات نشطة لا يتوفر منها مخزون.", count: metrics.out_of_stock_products, href: "/admin/dashboard/products", tone: "red" },
    { id: "low-stock", title: "مخزون منخفض", description: "منتجات نشطة متبقي منها خمس قطع أو أقل.", count: metrics.low_stock_products, href: "/admin/dashboard/products", tone: "amber" },
    { id: "new-customers", title: "عملاء جدد هذا الشهر", description: "عملاء أتموا طلبًا للمرة الأولى هذا الشهر.", count: metrics.new_customers_month, href: "/admin/dashboard/customers", tone: "blue" },
  ].filter((alert) => alert.count > 0);

  return NextResponse.json({ alerts }, { headers: { "Cache-Control": "no-store" } });
}
