"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FiArrowLeft, FiHeart, FiShoppingCart, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import { categories as defaultCategories, getProductColorImage, products as defaultProducts, type Category, type Product } from "../data/store-data";
import { useStore } from "./store-provider";

const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);
type CatalogView = "home" | "all" | "favorites" | "discounted" | "new-collection";

function ProductDetails({
  product,
  categories,
  onClose,
  buyNow,
}: {
  product: Product;
  categories: Category[];
  onClose: () => void;
  buyNow: boolean;
}) {
  const router = useRouter();
  const { addToCart } = useStore();
  const [size, setSize] = useState(product.sizes?.[0] ?? "");
  const [color, setColor] = useState(product.colors?.[0]?.hex ?? "");
  const selectedVariant = product.colors?.find((option) => option.hex.toLowerCase() === color.toLowerCase());
  const outOfStock = product.stock === 0;
  const displayName = selectedVariant?.productName ?? product.name;
  const displayDescription = selectedVariant?.description ?? product.description;
  const [activeImage, setActiveImage] = useState(getProductColorImage(product, product.colors?.[0]?.hex));
  function add() {
    addToCart(product, size, color || undefined);
    onClose();
    if (buyNow) {
      router.push("/cart");
      return;
    }
    toast.success(`تمت إضافة ${displayName} إلى السلة`);
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        className="relative grid w-full max-w-3xl grid-cols-2 overflow-hidden rounded-2xl bg-white shadow-2xl max-[640px]:max-h-[90vh] max-[640px]:grid-cols-1 max-[640px]:overflow-y-auto"
      >
        <button
          onClick={onClose}
          aria-label="إغلاق التفاصيل"
          className="absolute left-3 top-3 cursor-pointer
          hover:bg- z-10 grid size-9 place-items-center rounded-full bg-white/90 text-gray-900 shadow hover:brightness-95 transition"
        >
          <FiX className="size-5" />
        </button>
        <div className="relative min-h-[320px] bg-gray-100 max-[640px]:min-h-[250px]">
          <Image
            src={activeImage}
            alt={displayName}
            fill
            unoptimized
            sizes="(max-width: 640px) 90vw, 45vw"
            className="object-contain p-2"
          />
        </div>
        <div className="flex flex-col p-7 max-[640px]:p-5">
          {categories.find((category) => category.id === product.category) && (
            <p className="text-xs font-semibold text-gray-500">BABABDO / {categories.find((category) => category.id === product.category)?.nameAr}</p>
          )}
          <h2 id="product-dialog-title" className="mt-2 text-2xl font-bold">
            {displayName}
          </h2>
          <Link
            href={`/products/${product.id}`}
            onClick={onClose}
            className="mt-1 w-fit text-xs font-semibold text-gray-500 underline"
          >
            تفاصيل المنتج كاملة
          </Link>
          {displayDescription?.trim() && <p className="mt-4 leading-7 text-gray-600">{displayDescription}</p>}
          <div className="mt-5 flex items-center gap-3">
            <strong className="text-xl">EGP {money(product.price)}</strong>
            {product.oldPrice != null && (<del className="text-sm text-gray-500">
              EGP {money(product.oldPrice)}
            </del>)}
          </div>
          {product.sizes?.length ? (<fieldset className="mt-6">
            <legend className="mb-3 text-sm font-bold">اختار المقاس</legend>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((item) => (
                <button
                  key={item}
                  onClick={() => setSize(item)}
                  aria-pressed={size === item}
                  className={`min-w-11 rounded-lg border px-3 py-2 text-sm font-semibold transition ${size === item ? "cursor-pointer border-gray-900 bg-gray-900 text-white" : "border-gray-300 hover:border-gray-900"} hover:brightness-95`}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>) : null}
          {product.colors?.length ? (
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-bold">اختار درجة اللون</legend>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((option) => (
                  <button
                    key={option.hex}
                    type="button"
                    title={`درجة اللون ${option.hex}`}
                    aria-label={`اختيار درجة اللون ${option.hex}`}
                    aria-pressed={color === option.hex}
                    onClick={() => {
                      setColor(option.hex);
                      setActiveImage(getProductColorImage(product, option.hex));
                    }}
                    className={`cursor-pointer grid size-9 place-items-center rounded-full border transition hover:bg-gray-100 ${color === option.hex ? "border-gray-950 ring-1 ring-gray-950" : "border-gray-300"}`}
                  >
                    <span className="size-5 rounded-full border border-black/10" style={{ backgroundColor: option.hex }} />
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}
          <button
            onClick={add}
            disabled={outOfStock}
            className="mt-10 cursor-pointer flex min-h-12 items-center justify-center gap-2 rounded-full bg-gray-950 px-5 py-4 font-bold text-white transition hover:bg-gray-700 max-[640px]:mt-5 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40 !text-white"
          >
            <FiShoppingCart />
            {buyNow ? "اشتري الآن" : "أضف للسلة"}
          </button>
        </div>
      </section>
    </div>
  );
}

function ProductCard({
  product,
  openDetails,
}: {
  product: Product;
  openDetails: (product: Product, buyNow?: boolean) => void;
}) {
  const { favorites, toggleFavorite } = useStore();
  const saved = favorites.includes(product.id);
  const outOfStock = product.stock === 0;
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <button
        onClick={() => toggleFavorite(product.id)}
        aria-label={saved ? "إزالة من المفضلة" : "إضافة للمفضلة"}
        aria-pressed={saved}
        className="cursor-pointer absolute left-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/90 text-gray-900 shadow-sm transition hover:scale-105 hover:brightness-95"
      >
        <FiHeart
          className={`size-5 ${saved ? "fill-red-600 text-red-600" : ""}`}
        />
      </button>
      {product.discount?.trim() && (<span className="absolute right-3 top-3 z-10 rounded-full bg-gray-950 px-3 py-1 text-xs font-bold text-white">
        -{product.discount}
      </span>)}
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-[1.14] w-full overflow-hidden bg-gray-100"
        aria-label={`تفاصيل ${product.name}`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 46vw, (max-width: 1000px) 30vw, 24vw"
          className="object-contain p-2 transition duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="p-3.5 max-[640px]:p-3">
        <Link
          href={`/products/${product.id}`}
          className="block w-full text-right font-bold text-gray-950"
        >
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <strong className="text-base">EGP {money(product.price)}</strong>
          {product.oldPrice != null && (<del className="text-xs text-gray-400">
            EGP {money(product.oldPrice)}
          </del>)}
        </div>
        {product.stock != null && <p className={`mt-1 text-[11px] font-semibold ${product.stock > 0 ? "text-gray-500" : "text-red-700"}`}>{product.stock > 0 ? `المتاح: ${product.stock} قطعة` : "نفد المخزون"}</p>}
        <div className="mt-2 grid grid-cols-2 gap-2 max-[480px]:grid-cols-1">
          <button
            onClick={() => openDetails(product, true)}
            disabled={outOfStock}
            className="flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gray-950 px-2 py-2 text-[11px] font-semibold text-white transition hover:bg-gray-700 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40 !text-white"
          >
            <FiShoppingCart />
            اشتري الآن
          </button>
          <button
            onClick={() => openDetails(product)}
            disabled={outOfStock}
            className="flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-gray-950 px-2 py-2 text-[11px] font-semibold text-gray-950 transition hover:bg-gray-100 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiShoppingCart />
            أضف للسلة
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ProductShowcase({
  view = "home",
  initialProducts = defaultProducts,
  initialCategories = defaultCategories,
  initialCategory = null,
}: {
  view?: CatalogView;
  initialProducts?: Product[];
  initialCategories?: Category[];
  initialCategory?: string | null;
}) {
  const router = useRouter();
  const {
    catalogProducts,
    catalogCategories,
    activeCategory,
    favorites,
    searchQuery,
    setShowFavorites,
    setActiveCategory,
    setSearchQuery,
  } = useStore();
  const products = catalogProducts ?? initialProducts;
  const categories = catalogCategories ?? initialCategories;
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [buyNowIntent, setBuyNowIntent] = useState(false);
  const selectedLiveProduct = selectedProduct
    ? products.find((product) => product.id === selectedProduct.id) ?? null
    : null;
  const isFavoritesView = view === "favorites";
  const isDiscountedView = view === "discounted";
  const isNewCollectionView = view === "new-collection";
  const categoryFilter = view === "home" ? null : view === "all" ? initialCategory ?? activeCategory : null;
  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesCategory =
          !categoryFilter || product.category === categoryFilter;
        const matchesFavorite =
          !isFavoritesView || favorites.includes(product.id);
        const matchesDiscount =
          !isDiscountedView || Boolean(product.discount?.trim());
        const matchesNewCollection =
          !isNewCollectionView || product.collections?.includes("new");
        const matchesSearch =
          !searchQuery ||
          product.name
            .toLocaleLowerCase("ar")
            .includes(searchQuery.trim().toLocaleLowerCase("ar"));
        return matchesCategory && matchesFavorite && matchesDiscount && matchesNewCollection && matchesSearch;
      }),
    [categoryFilter, favorites, products, isDiscountedView, isFavoritesView, isNewCollectionView, searchQuery],
  );

  const displayedProducts = view === "home" ? filteredProducts.slice(0, 4) : filteredProducts;
  const hasFilter = Boolean(categoryFilter || searchQuery || isFavoritesView || isDiscountedView || isNewCollectionView);
  const sectionTitle =
    view === "all"
      ? "كل المنتجات"
      : isFavoritesView
        ? "منتجاتك المفضلة"
        : isDiscountedView
          ? "المنتجات المخفضة"
          : isNewCollectionView
            ? "New Collection"
            : categoryFilter
          ? (categories.find((category) => category.id === categoryFilter)
              ?.nameAr ?? "المنتجات")
          : "أحدث المنتجات";
  const SectionHeading = view === "home" ? "h2" : "h1";
  function clearFilters() {
    setActiveCategory(null);
    setShowFavorites(false);
    setSearchQuery("");
    if (view === "all" && initialCategory) router.replace("/products");
  }

  return (
    <section
      id="products"
      className={`mx-auto w-full max-w-[1280px] scroll-mt-4 px-6 pt-7 max-[640px]:px-4 ${view !== "home" ? "min-h-[60vh] pb-8 pt-10" : ""}`}
    >
      <div className="mb-4 flex items-end justify-between gap-4 max-[480px]:items-start">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.16em] text-gray-500">
            BABABDO / COLLECTION
          </p>
          <SectionHeading className="text-2xl font-extrabold max-[640px]:text-xl">
            {sectionTitle}
          </SectionHeading>
        </div>
        <div className="flex items-center gap-2">
          {view === "home" && (
            <Link
              href="/products"
              onClick={clearFilters}
              className="flex items-center gap-2 rounded-full bg-gray-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-gray-700 hover:brightness-95 !text-white"
            >
              <FiArrowLeft className="size-4" />
              عرض الكل
            </Link>
          )}
          {hasFilter && (view === "home" || view === "all") && (
            <button
              onClick={clearFilters}
              className="cursor-pointer rounded-full border border-gray-300 px-3 py-2 text-xs font-semibold hover:bg-gray-100 hover:brightness-95 transition"
            >
              إلغاء التصفية
            </button>
          )}
          {view === "all" && (
            <Link
              href="/favorites"
              className="flex items-center gap-2 rounded-full bg-gray-950 px-4 py-2 text-xs font-bold text-white hover:brightness-95 transition !text-white"
            >
              <FiHeart />
              المفضلة
            </Link>
          )}
          {(view === "favorites" || view === "discounted" || view === "new-collection") && (
            <Link
              href="/products"
              className="rounded-full bg-gray-950 px-4 py-2 text-xs font-bold text-white hover:brightness-95 transition !text-white"
            >
              كل المنتجات
            </Link>
          )}
        </div>
      </div>

      {searchQuery && (
        <p className="mb-3 text-sm text-gray-600">
          نتائج البحث عن:{" "}
          <strong className="text-gray-950">{searchQuery}</strong>
        </p>
      )}
      {filteredProducts.length ? (
        <div className="grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[480px]:gap-3">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              openDetails={(product, buyNow = false) => {
                setBuyNowIntent(buyNow);
                setSelectedProduct(product);
              }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-100 px-5 py-14 text-center">
          <p className="text-lg font-bold">
            {isFavoritesView
              ? "لسه ما أضفتش منتجات للمفضلة"
              : isDiscountedView
                ? "مفيش منتجات عليها خصم دلوقتي"
                : isNewCollectionView
                  ? "مفيش منتجات في المجموعة الجديدة دلوقتي"
                  : "مفيش منتجات مطابقة دلوقتي"}
          </p>
          <p className="mt-2 text-sm text-gray-600">
            {isFavoritesView
              ? "اضغط على علامة القلب في أي منتج عشان تحفظه هنا."
              : isDiscountedView
                ? "تابع المنتجات هنا لما تتوفر عليها خصومات."
                : isNewCollectionView
                  ? "تابع المجموعة الجديدة عشان تشوف المنتجات المضافة لها."
                  : "جرّب بحث أو قسم تاني."}
          </p>
          {view === "home" ? (
            <button
              onClick={clearFilters}
              className="cursor-pointer mt-5 rounded-full bg-gray-950 px-5 py-2.5 text-sm font-bold text-white hover:brightness-95 transition !text-white"
            >
              عرض كل المنتجات
            </button>
          ) : (
            <Link
              href="/products"
              className="mt-5 inline-flex rounded-full bg-gray-950 px-5 py-2.5 text-sm font-bold text-white hover:brightness-95 transition !text-white"
            >
              تصفح المنتجات
            </Link>
          )}
        </div>
      )}
      {selectedLiveProduct && (
        <ProductDetails
          key={selectedLiveProduct.id}
          product={selectedLiveProduct}
          categories={categories}
          onClose={() => setSelectedProduct(null)}
          buyNow={buyNowIntent}
        />
      )}
    </section>
  );
}
