import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FiArrowRight, FiPackage } from "react-icons/fi";
import { DataTable, PageHeading, adminCard, formatDate, formatMoney, OrderStatusBadge } from "../../../../../components/admin-ui";
import { requireAdmin } from "../../../../../lib/auth/admin";

export default async function CustomerDetailsPage({params}:{params:Promise<{id:string}>}){
 const{id}=await params;const{supabase}=await requireAdmin();
 const[{data:customer,error},{data:orders}]=await Promise.all([
  supabase.from("customers").select("id,name,phone,email,address,city,created_at").eq("id",id).maybeSingle(),
  supabase.from("orders").select("id,order_number,status,total,subtotal,shipping_cost,created_at,order_items(product_name_snapshot,product_image_snapshot,selected_size,selected_color,quantity,unit_price_snapshot)").eq("customer_id",id).order("created_at",{ascending:false}),
 ]);
 if(error||!customer)notFound();const orderRows=orders??[];const delivered=orderRows.filter((o)=>o.status==="delivered");const spend=delivered.reduce((sum,o)=>sum+Number(o.total),0);
 return <div dir="rtl"><PageHeading title={customer.name} description={`عميل منذ ${formatDate(customer.created_at)}`} action={<Link href="/admin/dashboard/customers" className="inline-flex h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold"><FiArrowRight/>العودة للعملاء</Link>}/>
 <div className="grid grid-cols-3 gap-3 max-[650px]:grid-cols-1"><article className={adminCard}><p className="text-xs text-gray-500">إجمالي الطلبات</p><b className="mt-2 block text-2xl">{orderRows.length}</b></article><article className={adminCard}><p className="text-xs text-gray-500">مشتريات تم تسليمها</p><b className="mt-2 block text-2xl">{delivered.length}</b></article><article className={adminCard}><p className="text-xs text-gray-500">إجمالي المشتريات المسلمة</p><b className="mt-2 block text-2xl">{formatMoney(spend)}</b></article></div>
 <section className={`${adminCard} mt-4`}><h3 className="font-extrabold">بيانات التواصل والتوصيل</h3><div className="mt-4 grid grid-cols-2 gap-4 text-sm max-[600px]:grid-cols-1"><p>الهاتف: <b dir="ltr">{customer.phone}</b></p><p>البريد: <b>{customer.email||"غير مسجل"}</b></p><p>المحافظة: <b>{customer.city}</b></p><p>العنوان: <b>{customer.address}</b></p></div></section>
 <section className="mt-5"><h3 className="mb-3 font-extrabold">سجل الطلبات</h3>{orderRows.length?<DataTable headers={["رقم الطلب","المنتجات","تاريخ الطلب","المجموع","الحالة"]}>{orderRows.map((order)=><tr key={order.id}><td className="px-4 py-3"><Link className="font-bold underline" href={`/admin/dashboard/orders/${order.id}`}>{order.order_number}</Link></td><td className="max-w-[300px] px-4 py-3">{(order.order_items??[]).map((item:{product_name_snapshot:string;quantity:number;selected_size:string;selected_color:string;product_image_snapshot:string},index:number)=><div key={`${item.product_name_snapshot}-${index}`} className="flex items-center gap-2 py-1"><Image src={item.product_image_snapshot} alt="" width={32} height={32} unoptimized className="rounded bg-gray-100"/><span className="truncate text-xs">{item.product_name_snapshot} × {item.quantity}{item.selected_size?` · ${item.selected_size}`:""}{item.selected_color?` · ${item.selected_color}`:""}</span></div>)}</td><td className="px-4 py-3 text-xs">{formatDate(order.created_at)}</td><td className="px-4 py-3 font-bold">{formatMoney(order.total)}</td><td className="px-4 py-3"><OrderStatusBadge status={order.status}/></td></tr>)}</DataTable>:<div className={`${adminCard} py-12 text-center text-sm text-gray-500`}><FiPackage className="mx-auto mb-2 text-2xl"/>لا توجد طلبات لهذا العميل.</div>}</section></div>
}
