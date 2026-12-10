import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";
import { isSupabaseConfigured } from "../supabase/config";

export async function getAdminSession() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const subject = claimsData?.claims?.sub;
  if (claimsError || typeof subject !== "string") return null;
  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id, display_name, email, role")
    .eq("user_id", subject)
    .eq("is_active", true)
    .maybeSingle();
  if (!admin) return null;
  return { supabase, userId: subject, admin };
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session) return null;
  return session;
}
