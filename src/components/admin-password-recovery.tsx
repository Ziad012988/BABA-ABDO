"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

type Mode = "loading" | "ready" | "invalid" | "saving" | "saved";

export function ResetAdminPassword() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("expired") === "1") {
      setError("رابط الاستعادة انتهت صلاحيته أو تم استخدامه. اطلب رابطًا جديدًا من هنا.");
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    void supabase.auth.getSession().then(({ data }) => {
      setMode(data.session ? "ready" : "invalid");
    });
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");
    if (password.length < 8) {
      setError("كلمة المرور لازم تكون 8 أحرف على الأقل.");
      return;
    }
    if (password !== confirmation) {
      setError("تأكيد كلمة المرور غير مطابق.");
      return;
    }

    setMode("saving");
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError("تعذر تغيير كلمة المرور. أعد فتح رابط الاستعادة أو اطلب رابطًا جديدًا.");
      setMode("ready");
      return;
    }
    await supabase.auth.signOut();
    setMode("saved");
    window.setTimeout(() => router.replace("/admin/login?password=updated"), 1200);
  }

  return (
    <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f1f1f0] px-4 py-10">
      <section className="w-full max-w-[440px] overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_24px_80px_rgba(0,0,0,.12)]">
        <div className="bg-[#111] px-8 py-7 text-center">
          <Image src="/bababdo-navbar-logo.png" width={230} height={80} alt="BABABDO" className="mx-auto h-auto w-[190px] object-contain brightness-0 invert" priority />
          <p className="mt-2 text-sm text-white/70">تعيين كلمة مرور جديدة</p>
        </div>
        <div className="grid gap-4 p-7 max-[500px]:p-5">
          {mode === "loading" && <p role="status" className="text-center text-gray-600">بنتأكد من صلاحية رابط الاستعادة...</p>}
          {mode === "invalid" && (
            <div className="grid gap-4 text-center">
              <p role="alert" className="rounded-xl bg-amber-50 p-4 leading-7 text-amber-900">رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا من صفحة الدخول.</p>
              <Link href="/admin/forgot-password" className="rounded-xl bg-black px-4 py-3 font-bold text-white hover:bg-gray-800">إرسال رابط جديد</Link>
            </div>
          )}
          {(mode === "ready" || mode === "saving") && (
            <form onSubmit={submit} className="grid gap-4">
              <label className="grid gap-1.5 font-bold">كلمة المرور الجديدة
                <input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" dir="ltr" className="h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-left outline-none focus:border-black" />
              </label>
              <label className="grid gap-1.5 font-bold">تأكيد كلمة المرور
                <input name="confirmation" type="password" required minLength={8} maxLength={128} autoComplete="new-password" dir="ltr" className="h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-left outline-none focus:border-black" />
              </label>
              {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
              <button disabled={mode === "saving"} className="h-12 cursor-pointer rounded-xl bg-black font-bold text-white hover:bg-gray-800 disabled:opacity-50">{mode === "saving" ? "جارٍ الحفظ..." : "حفظ كلمة المرور"}</button>
            </form>
          )}
          {mode === "saved" && <p role="status" className="rounded-xl bg-green-50 p-4 text-center font-semibold text-green-800">تم تغيير كلمة المرور. جاري تحويلك لتسجيل الدخول...</p>}
          {mode !== "invalid" && <Link href="/admin/login" className="text-center text-sm font-semibold text-gray-600 hover:text-black">العودة لتسجيل الدخول</Link>}
        </div>
      </section>
    </main>
  );
}

export function RequestAdminPasswordReset() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    setPending(false);
    if (resetError) {
      setError(
        resetError.code === "over_email_send_rate_limit" || resetError.status === 429
          ? "وصلنا للحد المؤقت لإرسال رسائل الاستعادة من Supabase. انتظر حتى ساعة ثم اطلب رابطًا جديدًا."
          : "تعذر إرسال الرابط حاليًا. تأكد من البريد وحاول مرة أخرى.",
      );
      return;
    }
    setMessage("لو البريد مسجل كمسؤول، هيوصلك رابط استعادة خلال دقائق. افتح الرابط من نفس الجهاز.");
  }

  return (
    <main dir="rtl" className="grid min-h-screen place-items-center bg-[#f1f1f0] px-4 py-10">
      <section className="w-full max-w-[440px] overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_24px_80px_rgba(0,0,0,.12)]">
        <div className="bg-[#111] px-8 py-7 text-center">
          <Image src="/bababdo-navbar-logo.png" width={230} height={80} alt="BABABDO" className="mx-auto h-auto w-[190px] object-contain brightness-0 invert" priority />
          <p className="mt-2 text-sm text-white/70">استعادة دخول الإدارة</p>
        </div>
        <form onSubmit={submit} className="grid gap-4 p-7 max-[500px]:p-5">
          <label htmlFor="reset-email" className="font-bold">البريد الإلكتروني</label>
          <input id="reset-email" type="email" required maxLength={254} autoComplete="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-left outline-none focus:border-black" placeholder="admin@example.com" />
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm leading-6 text-red-800">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm leading-6 text-green-800">{message}</p>}
          <button disabled={pending} className="h-12 cursor-pointer rounded-xl bg-black font-bold text-white hover:bg-gray-800 disabled:opacity-50">{pending ? "جارٍ الإرسال..." : "إرسال رابط الاستعادة"}</button>
          <Link href="/admin/login" className="text-center text-sm font-semibold text-gray-600 hover:text-black">العودة لتسجيل الدخول</Link>
        </form>
      </section>
    </main>
  );
}
