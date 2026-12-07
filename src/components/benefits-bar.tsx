import { FiAward, FiHeadphones, FiRefreshCw, FiShield } from "react-icons/fi";

const benefits = [
  { icon: FiAward, title: "جودة عالية", detail: "ومضمونة" },
  { icon: FiRefreshCw, title: "إرجاع واستبدال", detail: "بسهولة" },
  { icon: FiHeadphones, title: "دعم فني", detail: "24/7" },
  { icon: FiShield, title: "دفع آمن", detail: "ومتعدد الطرق" },
];

export default function BenefitsBar() {
  return (
    <section
      className="mx-auto my-5 grid w-[calc(100%-48px)] max-w-[1280px] grid-cols-4 divide-x divide-x-reverse divide-gray-400 rounded-xl bg-gray-200 px-3 py-4 max-[640px]:w-[calc(100%-28px)] max-[640px]:grid-cols-2 max-[640px]:divide-x-0 max-[640px]:divide-y max-[640px]:divide-y-reverse"
      aria-label="خدماتنا"
    >
      {benefits.map(({ icon: Icon, title, detail }) => (
        <div
          key={title}
          className="flex items-center justify-center gap-3 px-2 py-1 text-center text-sm font-bold max-[640px]:min-h-[68px]"
        >
          <Icon className="size-7 shrink-0 text-gray-900" />
          <span>
            {title}
            <small className="mt-0.5 block text-xs font-normal text-gray-700">
              {detail}
            </small>
          </span>
        </div>
      ))}
    </section>
  );
}
