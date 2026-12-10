"use client";

export type MetaPixelEvent = "ViewContent" | "AddToCart" | "Purchase";

type MetaEventParams = Record<string, string | number | string[] | undefined>;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackMetaEvent(event: MetaPixelEvent, params: MetaEventParams) {
  if (typeof window === "undefined") return;
  window.fbq?.("track", event, params);
}
