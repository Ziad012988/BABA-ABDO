"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "../supabase/server";
import { isSupabaseConfigured } from "../supabase/config";

export type LoginState = { error?: string } | null;

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(128),
});

export async function loginAdmin(_previous: LoginState, formData: FormData): Promise<LoginState> {
  if (!isSupabaseConfigured()) return { error: "إعداد Supabase غير مكتمل. راجع ملف .env.local." };
  const input = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!input.success) return { error: "أدخل بريدًا إلكترونيًا وكلمة مرور صالحين." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(input.data);
  if (error || !data.user) return { error: "بيانات الدخول غير صحيحة." };
  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();
  if (!admin) {
    await supabase.auth.signOut();
    return { error: "هذا الحساب غير مصرح له بدخول لوحة الإدارة." };
  }
  redirect("/admin/dashboard");
}

export async function logoutAdmin() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
