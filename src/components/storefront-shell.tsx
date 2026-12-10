"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import CartDrawer from "./cart-drawer";
import StoreFooter from "./store-footer";
import StoreHeader from "./store-header";
import { StoreProvider } from "./store-provider";
import { absoluteUrl, safeJsonLd, siteUrl } from "../lib/seo";
import StorePageViewTracker from "./store-page-view-tracker";

const storeJsonLd = [
  { "@context": "https://schema.org", "@type": "OnlineStore", "@id": `${siteUrl}#store`, name: "BABABDO", alternateName: "بابا عبدو", url: siteUrl, logo: absoluteUrl("/bababdo-navbar-logo.png"), sameAs: ["https://www.facebook.com/share/1K4WGySD3o/", "https://www.instagram.com/baba_abdo5100?lqvp=MTMyZmZoeTJqNGNmZw==", "https://www.tiktok.com/@babaabdo13?_r=1&_t=ZS-9C3heAFyO9t"] },
  { "@context": "https://schema.org", "@type": "WebSite", "@id": `${siteUrl}#website`, name: "BABABDO", alternateName: "بابا عبدو", url: siteUrl, inLanguage: "ar-EG", publisher: { "@id": `${siteUrl}#store` } },
];

export default function StorefrontShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return children;
  return (
    <StoreProvider>
      {storeJsonLd.map((schema) => <script key={schema["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />)}
      <StorePageViewTracker />
      <StoreHeader />
      {children}
      <StoreFooter />
      <CartDrawer />
    </StoreProvider>
  );
}
