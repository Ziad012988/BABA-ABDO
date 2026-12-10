import { NextResponse } from "next/server";
import { EGYPTIAN_GOVERNORATES } from "../../../data/customer-validation";
import { getShippingPrice, getShippingRate } from "../../../data/shipping";
import { isSupabaseConfigured } from "../../../lib/supabase/config";
import { createClient } from "../../../lib/supabase/server";

export async function GET(){
 if(!isSupabaseConfigured())return NextResponse.json({data:EGYPTIAN_GOVERNORATES.map((governorate)=>({governorate,price:getShippingPrice(governorate),zone:getShippingRate(governorate)?.zone??"remote"}))});
 const supabase=await createClient();const{data,error}=await supabase.from("shipping_rates").select("governorate,price,zone");
 if(error)return NextResponse.json({error:"shipping_unavailable"},{status:503});
 return NextResponse.json({data},{headers:{"Cache-Control":"no-store"}});
}
