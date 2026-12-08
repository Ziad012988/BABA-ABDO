"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiFacebook, FiInstagram, FiSend } from "react-icons/fi";
import { FaTiktok } from "react-icons/fa6";

const quickLinks = [
  { label: "الرئيسية", href: "/" },
  { label: "المنتجات", href: "/#products" },
  { label: "الأقسام", href: "/#categories" },
  { label: "من نحن", href: "/#about" },
  { label: "اتصل بنا", href: "/#footer" },
];

export default function StoreFooter() {
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    localStorage.setItem("bababdo-newsletter-draft", String(form.get("email")));
    setSubscribed(true);
    event.currentTarget.reset();
  }

  return (
    <footer id="footer" className="mt-8 bg-gray-950 text-white">
      <div className="mx-auto grid max-w-[1280px] grid-cols-[1.25fr_1fr_0.65fr_1fr] gap-8 px-6 py-9 max-[850px]:grid-cols-2 max-[500px]:grid-cols-1 max-[500px]:gap-6 max-[500px]:px-5">
        <div id="about">
          <Link href="/" className="inline-flex max-w-48 items-center"><Image src="/bababdo-navbar-logo.png" alt="BABABDO" width={916} height={280} className="h-auto w-full brightness-0 invert" /></Link>
          <p className="mt-3 max-w-xs text-sm leading-7 text-gray-300">أكتر من مجرد ملابس.. أسلوب حياة.</p>
          <div className="mt-4 flex gap-2.5">
            <a href="https://www.facebook.com/share/1K4WGySD3o/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid size-9 place-items-center rounded-full border border-gray-600 hover:bg-gray-800"><FiFacebook /></a>
            <a href="https://www.instagram.com/baba_abdo5100?lqvp=MTMyZmZoeTJqNGNmZw==" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-9 place-items-center rounded-full border border-gray-600 hover:bg-gray-800"><FiInstagram /></a>
            <a href="https://www.tiktok.com/@babaabdo13?_r=1&_t=ZS-9C3heAFyO9t" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="grid size-9 place-items-center rounded-full border border-gray-600 hover:bg-gray-800"><FaTiktok /></a>
          </div>
        </div>

        <div><h2 className="mb-3 font-bold">روابط سريعة</h2><nav className="grid grid-cols-2 gap-y-2 text-sm text-gray-300">{quickLinks.map((link) => <Link key={link.label} className="hover:text-white" href={link.href}>{link.label}</Link>)}</nav></div>

        <div><h2 className="mb-3 font-bold">خدمتنا</h2><ul className="space-y-2 text-sm text-gray-300"><li>الشحن والتوصيل</li><li>الدفع الآمن</li><li>الاستبدال والاسترجاع</li><li>خدمة العملاء</li></ul></div>

        <div><h2 className="font-bold">اشترك في نشرتنا البريدية</h2><p className="mt-2 text-sm leading-6 text-gray-300">وصلك آخر العروض والخصومات.</p><form onSubmit={subscribe} className="mt-3 flex h-11 overflow-hidden rounded-full border border-gray-500 bg-white">
          <input name="email" type="email" required placeholder="بريدك الإلكتروني" aria-label="البريد الإلكتروني" className="min-w-0 flex-1 px-4 text-sm text-gray-950 outline-none" />
          <button aria-label="اشتراك" className="cursor-pointer grid w-12 place-items-center bg-gray-800 text-white hover:bg-gray-700 hover:brightness-95 transition"><FiSend /></button>
        </form>{subscribed && <p role="status" className="mt-2 text-xs text-green-300">شكرًا! اتحفظ بريدك على الجهاز.</p>}</div>
      </div>

      <div className="border-t border-gray-800"><div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-4 text-xs text-gray-300 max-[600px]:flex-col max-[600px]:items-start">
        <div className="flex items-center gap-4 text-sm font-bold"><span>VISA</span><span className="text-amber-400">●●</span><span className="italic text-blue-300">PayPal</span></div>
        <p>© 2026 BABABDO. جميع الحقوق محفوظة.</p><span>العربية　◎</span>
      </div></div>
    </footer>
  );
}
