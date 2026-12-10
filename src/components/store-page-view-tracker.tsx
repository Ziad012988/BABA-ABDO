"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const VISITOR_KEY="bababdo-visitor-v1";
export default function StorePageViewTracker(){
 const pathname=usePathname();
 useEffect(()=>{
  if(pathname.startsWith("/admin"))return;
  try{
   let visitorId=localStorage.getItem(VISITOR_KEY);
   if(!visitorId){visitorId=crypto.randomUUID();localStorage.setItem(VISITOR_KEY,visitorId)}
   void fetch("/api/page-view",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:pathname,visitorId}),keepalive:true}).catch(()=>undefined);
  }catch{/* Storage may be disabled; visits are then not counted. */}
 },[pathname]);
 return null;
}
