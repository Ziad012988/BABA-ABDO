import type { EGYPTIAN_GOVERNORATES } from "./customer-validation";

export type ShippingZone = "cairo_giza" | "delta_canal" | "upper_egypt" | "remote";

const zones: Record<ShippingZone, { label: string; price: number; governorates: readonly string[] }> = {
  cairo_giza: { label: "القاهرة والجيزة", price: 84, governorates: ["القاهرة", "الجيزة"] },
  delta_canal: {
    label: "الدلتا والقناة",
    price: 96,
    governorates: ["الإسكندرية", "القليوبية", "الدقهلية", "الشرقية", "الغربية", "المنوفية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس"],
  },
  upper_egypt: {
    label: "صعيد مصر",
    price: 108,
    governorates: ["الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "الوادي الجديد"],
  },
  remote: {
    label: "المناطق البعيدة",
    price: 108,
    governorates: ["البحر الأحمر", "مطروح", "شمال سيناء", "جنوب سيناء"],
  },
};

export function getShippingRate(city: string): { zone: ShippingZone; label: string; price: number } | null {
  for (const [zone, config] of Object.entries(zones) as [ShippingZone, (typeof zones)[ShippingZone]][]) {
    if (config.governorates.includes(city)) return { zone, label: config.label, price: config.price };
  }
  return null;
}

export function getShippingPrice(city: (typeof EGYPTIAN_GOVERNORATES)[number]): number {
  return getShippingRate(city)?.price ?? 108;
}
