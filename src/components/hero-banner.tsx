"use client";

import Image from "next/image";
import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";

export default function HeroBanner() {
  return (
    <section
      className="relative mx-auto mt-3 h-[min(34vw,390px)] min-h-[250px] w-[calc(100%-32px)] max-w-[1440px] overflow-hidden rounded-2xl bg-[#151515] max-[640px]:h-[260px] max-[640px]:min-h-0 max-[640px]:w-[calc(100%-24px)]"
      aria-label="مجموعة BABABDO"
    >
      <Image
        src="/bababdo-hero.webp"
        alt="عارض يرتدي إطلالة BABABDO"
        fill
        priority
        sizes="100vw"
        className="object-cover object-left"
      />
      <div className="absolute inset-0 bg-gradient-to-l from-black/10 via-transparent to-black/20" />
      <div className="absolute inset-y-0 right-0 flex w-[52%] flex-col items-center justify-center px-5 text-center text-white max-[640px]:w-[58%] max-[640px]:px-2">
        <p className="text-[clamp(0.55rem,1.5vw,1rem)] font-medium tracking-[0.38em] max-[640px]:tracking-[0.2em]" dir="ltr">
          MEN’S FASHION
        </p>
        <h1 className="mt-2 w-[82%] max-w-[460px] max-[640px]:w-[95%]">
          <Image
            src="/bababdo-navbar-logo.png"
            alt="بابا عبدو BABABDO للملابس الرجالي"
            width={916}
            height={280}
            sizes="(max-width: 640px) 52vw, 42vw"
            className="h-auto w-full object-contain"
          />
        </h1>
        <p className="mt-2 text-[clamp(0.85rem,2.4vw,1.65rem)] tracking-[0.23em] max-[640px]:mt-1 max-[640px]:text-[clamp(0.7rem,3.2vw,1.1rem)]">
          Wear Your Style
        </p>
        <span className="mt-3 h-px w-28 bg-white/70 max-[640px]:mt-2 max-[640px]:w-16" />
        <Link
          href="/products"
          className="group mt-5 inline-flex min-h-11 flex-row-reverse items-center gap-2 rounded-full bg-white py-1 pr-1 pl-5 text-sm font-bold !text-black transition hover:bg-gray-200 hover:shadow-lg max-[640px]:mt-3 max-[640px]:min-h-9 max-[640px]:gap-1.5 max-[640px]:pl-3 max-[640px]:pr-1 max-[640px]:text-xs"
        >
          تسوق الآن
          <span className="grid size-9 place-items-center rounded-full bg-gray-950 text-white transition group-hover:bg-gray-800 max-[640px]:size-7">
            <FiChevronRight className="size-5 max-[640px]:size-4" />
          </span>
        </Link>
      </div>
    </section>
  );
}
