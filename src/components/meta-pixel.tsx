"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
const validPixelId = pixelId && /^\d+$/.test(pixelId) ? pixelId : null;

export default function MetaPixel() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (!validPixelId || previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.fbq?.("track", "PageView");
  }, [pathname]);

  if (!validPixelId) return null;

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${validPixelId}');fbq('track','PageView');`}
    </Script>
  );
}
