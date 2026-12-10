import { z } from "zod";
import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";
import { isSupabaseConfigured } from "../../../lib/supabase/config";

const schema = z.object({
  path: z.string().startsWith("/").max(300).refine((value) => !value.startsWith("/admin") && !value.includes("?")),
  visitorId: z.uuid(),
});
const rateLimit = new Map<string,{count:number;until:number}>();

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return NextResponse.json({ recorded: false, reason: "not_configured" }, { status: 503 });
  const origin=request.headers.get("origin");if(origin&&origin!==new URL(request.url).origin)return NextResponse.json({recorded:false},{status:403});
  const ip=request.headers.get("x-real-ip")??request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??"unknown";const now=Date.now();for(const[key,value]of rateLimit)if(value.until<=now)rateLimit.delete(key);const previous=rateLimit.get(ip);if(previous&&previous.count>=100&&previous.until>now)return NextResponse.json({recorded:false},{status:429});rateLimit.set(ip,previous&&previous.until>now?{...previous,count:previous.count+1}:{count:1,until:now+60_000});
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ recorded: false }, { status: 400 });
  const supabase = await createClient();
  const { error } = await supabase.from("page_views").insert({ page_path: input.data.path, visitor_id: input.data.visitorId });
  return error
    ? NextResponse.json({ recorded: false }, { status: 503 })
    : NextResponse.json({ recorded: true }, { status: 201 });
}
