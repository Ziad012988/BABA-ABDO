"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { FiLock, FiLogIn } from "react-icons/fi";
import { loginAdmin } from "../../../lib/auth/actions";
import { isSupabaseConfigured } from "../../../lib/supabase/config";

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(loginAdmin, null);
  const configured = isSupabaseConfigured();
  return (
    <main
      dir="rtl"
      className="grid min-h-screen place-items-center bg-[#f1f1f0] px-4 py-10"
    >
      <section className="w-full max-w-[440px] overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_24px_80px_rgba(0,0,0,.12)]">
        <div className="relative overflow-hidden bg-[#111] px-8 pb-9 pt-8 text-center text-white">
          <div className="pointer-events-none absolute -left-10 -top-16 size-56 rounded-full bg-white/10 blur-3xl" />
          <Image
            src="/bababdo-navbar-logo.png"
            width={230}
            height={80}
            alt="BABABDO"
            className="relative mx-auto h-auto w-[210px] object-contain brightness-0 invert"
            priority
          />
          <p className="relative mt-2 text-sm text-white/65">
            دخول آمن لإدارة المتجر
          </p>
        </div>
        <form action={action} className="grid gap-4 p-7 max-[500px]:p-5">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              maxLength={254}
              dir="ltr"
              className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-left outline-none focus:border-gray-900"
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-bold"
            >
              كلمة المرور
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              maxLength={128}
              dir="ltr"
              className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-left outline-none focus:border-gray-900"
              placeholder="••••••••••"
            />
          </div>
          {!configured && (
            <p
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-900"
            >
              Supabase غير مُعد بعد. أضف عنوان المشروع ومفتاح النشر في متغيرات
              البيئة، وشغّل migration قاعدة البيانات.
            </p>
          )}
          {state?.error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              {state.error}
            </p>
          )}
          <button
            disabled={pending || !configured}
            className="mt-2 flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#111] font-bold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <FiLogIn />
            {pending ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
          </button>
          <Link
            href="/admin/forgot-password"
            className="mx-auto cursor-pointer text-sm font-semibold text-gray-600 underline-offset-4 hover:text-black hover:underline"
          >
            نسيت كلمة المرور؟
          </Link>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
            <FiLock />
            الدخول للمسؤولين المضافين يدويًا فقط
          </p>
        </form>
      </section>
    </main>
  );
}
