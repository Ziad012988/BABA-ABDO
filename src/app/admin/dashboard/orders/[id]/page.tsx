import { notFound } from "next/navigation";
import { AdminOrderDetails } from "../../../../../components/admin-order-details";
import { requireAdmin } from "../../../../../lib/auth/admin";

export const dynamic = "force-dynamic";
export default async function OrderDetailsPage({params}:{params:Promise<{id:string}>}){
 const{id}=await params;const{supabase}=await requireAdmin();
 const[{data:order,error},{data:history}]=await Promise.all([
  supabase.from("orders").select("*,order_items(*)").eq("id",id).maybeSingle(),
  supabase.from("order_status_history").select("old_status,new_status,note,created_at").eq("order_id",id).order("created_at"),
 ]);
 if(error||!order)notFound();return <AdminOrderDetails initialOrder={{...order,history:history??[]}}/>;
}
