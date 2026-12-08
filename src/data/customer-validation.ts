export const EGYPTIAN_GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الدقهلية",
  "الشرقية",
  "الغربية",
  "المنوفية",
  "البحيرة",
  "كفر الشيخ",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "شمال سيناء",
  "جنوب سيناء",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "الوادي الجديد",
  "مطروح",
] as const;

function toWesternDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, (digit) =>
    String("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹".indexOf(digit) % 10),
  );
}

export function normalizeEgyptianMobileNumber(value: string): string | null {
  const normalized = toWesternDigits(value.trim());
  if (!/^\+?[0-9\s()-]+$/.test(normalized)) return null;

  const digits = normalized.replace(/\D/g, "");
  const local = digits.startsWith("0020")
    ? digits.slice(4)
    : digits.startsWith("20")
      ? digits.slice(2)
      : digits;

  if (/^01[0125]\d{8}$/.test(local)) return local;
  if (/^1[0125]\d{8}$/.test(local)) return `0${local}`;
  return null;
}

export function isValidCustomerName(value: string) {
  const normalized = value.trim().replace(/\s+/g, " ");
  return normalized.length >= 3 && normalized.length <= 80 && /^[\p{L}\p{M}]+(?:[ .’'-][\p{L}\p{M}]+)*$/u.test(normalized);
}
