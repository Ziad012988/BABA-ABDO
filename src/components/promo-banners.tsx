import Image from "next/image";
import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export default function PromoBanners() {
  return (
    <section className="mx-auto grid w-full max-w-[1280px] grid-cols-2 gap-5 px-6 pt-7 max-[640px]:grid-cols-1 max-[640px]:gap-3 max-[640px]:px-4" aria-label="عروض BABABDO">
      <div className="relative flex aspect-[3.16] items-center overflow-hidden rounded-xl bg-gray-950 shadow-sm">
        <Image src="/bababdo-promo-collection.webp" alt="مجموعة BABABDO الجديدة" fill sizes="(max-width: 640px) 92vw, 48vw" className="object-cover" />
        <span className="absolute inset-y-0 right-0 flex w-[62%] flex-col items-center justify-center px-3 text-center text-white max-[420px]:w-[64%] max-[420px]:px-1.5" dir="ltr">
          <strong className="block whitespace-nowrap text-[clamp(14px,2.4vw,28px)] font-extrabold leading-none tracking-wide">NEW COLLECTION</strong>
          <span className="mt-1.5 block text-[clamp(12px,1.6vw,18px)] italic leading-tight">Be Different</span>
          <Link href="/products/new-collection" aria-label="اكتشف المجموعة الجديدة" className="group/cta mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[clamp(10px,1vw,13px)] font-bold text-gray-950 transition duration-200 hover:bg-gray-950 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-[420px]:mt-2 max-[420px]:gap-1.5 max-[420px]:px-2 max-[420px]:py-1">
            <FiChevronLeft className="size-3.5 transition-transform group-hover/cta:-translate-x-0.5" />اكتشف المزيد
          </Link>
        </span>
      </div>

      <div className="relative flex aspect-[3.16] items-center overflow-hidden rounded-xl bg-gray-200 shadow-sm">
        <Image src="/bababdo-promo-sale.webp" alt="خصومات BABABDO تصل إلى 50%" fill sizes="(max-width: 640px) 92vw, 48vw" className="object-cover" />
        <span className="absolute inset-y-0 left-0 flex w-[46%] flex-col items-start justify-center pl-[3%] text-gray-950 max-[420px]:w-[49%]">
          <span className="block text-[clamp(15px,2vw,24px)] font-extrabold leading-none tracking-wide" dir="ltr">UP TO</span>
          <strong className="mt-0.5 block whitespace-nowrap text-[clamp(26px,3.2vw,42px)] font-black leading-[0.9] tracking-tight" dir="ltr">50% OFF</strong>
          <span className="mt-1 block w-full text-center text-[clamp(10px,1.1vw,14px)] font-bold leading-tight" dir="rtl">خصومات تصل إلى</span>
          <Link href="/products/discounted" aria-label="تسوق المنتجات المخفضة" className="group/cta mt-2 inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-[clamp(10px,1vw,13px)] font-bold text-gray-950 shadow-sm transition duration-200 hover:bg-gray-950 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-950 max-[420px]:mt-1.5 max-[420px]:gap-1.5 max-[420px]:pr-2">
            <span className="grid size-6 place-items-center rounded-full bg-gray-950 text-white transition-colors group-hover/cta:bg-white group-hover/cta:text-gray-950 max-[420px]:size-5"><FiChevronRight className="size-3.5 transition-transform group-hover/cta:translate-x-0.5" /></span>تسوق الآن
          </Link>
        </span>
      </div>
    </section>
  );
}
