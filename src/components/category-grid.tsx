"use client";

import Image from "next/image";
import { categories as defaultCategories, type Category } from "../data/store-data";
import { useStore } from "./store-provider";

export default function CategoryGrid({ showTitle = false, compact = false, categories = defaultCategories }: { showTitle?: boolean; compact?: boolean; categories?: Category[] }) {
  const { activeCategory, catalogCategories, setActiveCategory, setShowFavorites } = useStore();
  const displayedCategories = catalogCategories ?? categories;

  function chooseCategory(id: string) {
    setShowFavorites(false);
    setActiveCategory(activeCategory === id ? null : id);
    document
      .getElementById("products")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section
      id="categories"
      className="mx-auto w-full max-w-[1280px] px-6 pt-5 max-[640px]:px-4"
      aria-label="تسوق حسب القسم"
    >
      {showTitle && <h2 className="mb-4 text-2xl font-extrabold max-[640px]:text-xl">تسوق حسب القسم</h2>}
      <div className={compact ? "flex flex-wrap gap-2" : "grid grid-cols-6 gap-3 max-[900px]:grid-cols-3 max-[500px]:grid-cols-2"}>
        {displayedCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => chooseCategory(category.id)}
            aria-pressed={activeCategory === category.id}
            className={`group ${compact ? "flex aspect-square w-[76px] flex-col items-center justify-center rounded-lg bg-gray-100 px-1 text-center" : "overflow-hidden rounded-xl border bg-gradient-to-b from-gray-100 to-gray-200 text-center"} transition hover:-translate-y-1 hover:shadow-md ${activeCategory === category.id ? "cursor-pointer border-gray-900 bg-gray-200 ring-1 ring-gray-900" : compact ? "border border-gray-200" : "border-gray-200"} hover:brightness-95`}
          >
            {!compact && (
            <span className="relative block aspect-[1.25] w-full overflow-hidden">
              <Image
                src={category.image}
                alt={category.nameAr}
                fill
                sizes="(max-width: 500px) 45vw, (max-width: 900px) 28vw, 16vw"
                className="object-contain p-1 transition duration-300 group-hover:scale-105"
              />
            </span>
            )}
            <span className={compact ? "text-sm font-bold text-gray-900" : "block pb-3 pt-1 font-bold text-gray-900"}>
              {category.nameAr}
              {!compact && <span className="mt-0.5 block text-xs font-normal text-gray-700">
                {category.nameEn}
              </span>}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
