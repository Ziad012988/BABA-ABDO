"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiArrowLeft,
  FiMinus,
  FiPlus,
  FiShoppingCart,
  FiStar,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { getProductColorImage, type Category, type Product } from "../data/store-data";
import { useStore } from "./store-provider";
import { trackMetaEvent } from "../lib/meta-pixel";

const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);

export default function ProductDetailView({
  product: initialProduct,
  categories: initialCategories,
  allProducts: initialProducts,
}: {
  product: Product;
  categories: Category[];
  allProducts: Product[];
}) {
  const router = useRouter();
  const { addToCart, cart, catalogProducts, catalogCategories } = useStore();
  const liveProduct = catalogProducts?.find((item) => item.id === initialProduct.id);
  const product = liveProduct ?? initialProduct;
  const categories = catalogCategories ?? initialCategories;
  const allProducts = catalogProducts ?? initialProducts;
  const productImages = [
    ...new Set([
      product.image,
      ...(product.images ?? []),
      ...(product.colors ?? []).flatMap((color) => [color.image, ...(color.images ?? [])]).filter((image): image is string => Boolean(image)),
    ]),
  ];
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0]?.name ?? "",
  );
  const selectedVariant = product.colors?.find((color) => color.name === selectedColor);
  const displayName = selectedVariant?.productName ?? product.name;
  const displayDescription = selectedVariant?.description ?? product.description;
  const [activeImage, setActiveImage] = useState(
    getProductColorImage(product, product.colors?.[0]?.name),
  );
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const quantityAlreadyInCart = cart.filter((line) => line.product.id === product.id).reduce((total, line) => total + line.quantity, 0);
  const stockRemaining = product.stock == null ? null : Math.max(0, product.stock - quantityAlreadyInCart);
  const quantityLimit = stockRemaining == null ? 10 : stockRemaining;
  const category = categories.find((item) => item.id === product.category);
  const related = allProducts.filter((item) => item.id !== product.id).slice(0, 3);

  useEffect(() => {
    trackMetaEvent("ViewContent", {
      content_ids: [product.id],
      content_name: displayName,
      content_type: "product",
      currency: "EGP",
      value: product.price,
    });
  }, [displayName, product.id, product.price]);

  if (catalogProducts && !liveProduct) {
    return (
      <main className="mx-auto max-w-[1180px] px-6 py-20 text-center" dir="rtl">
        <h1 className="text-2xl font-bold">المنتج لم يعد متاحًا</h1>
        <Link href="/products" className="mt-5 inline-flex rounded-full bg-black px-6 py-3 font-bold text-white">عرض المنتجات</Link>
      </main>
    );
  }

  function addSelectionToCart() {
    if (stockRemaining === 0) return;
    const quantityToAdd = Math.min(quantity, quantityLimit);
    for (let index = 0; index < quantityToAdd; index += 1) {
      addToCart(product, selectedSize, selectedColor || undefined);
    }
  }

  function addToCartOnly() {
    addSelectionToCart();
    toast.success(`تمت إضافة ${displayName} إلى السلة`);
  }

  function buyNow() {
    addSelectionToCart();
    router.push("/cart");
  }

  return (
    <main
      className="mx-auto max-w-[1180px] px-6 py-8 max-[640px]:px-4 max-[640px]:py-5"
      dir="rtl"
    >
      <nav className="mb-5 flex items-center gap-2 text-xs text-gray-500">
        <Link href="/" className="hover:text-gray-950">
          الرئيسية
        </Link>
        <span>/</span>
        {category && (
          <>
            <Link href="/#categories" className="hover:text-gray-950">{category.nameAr}</Link>
            <span>/</span>
          </>
        )}
        <span className="text-gray-900">{displayName}</span>
      </nav>
      <section className="grid grid-cols-2 gap-8 max-[760px]:grid-cols-1 max-[760px]:gap-5">
        <div>
          <div className="relative aspect-[0.9] overflow-hidden rounded-2xl bg-gray-100 max-[760px]:aspect-square">
            <Image
              src={activeImage}
              alt={displayName}
              fill
              unoptimized
              priority
              sizes="(max-width: 760px) 92vw, 48vw"
              className="object-contain p-3"
            />
          </div>
          {Boolean(product.images?.length || product.colors?.length) && (
            <div className="mt-3 flex max-w-full gap-3 overflow-x-auto pb-1">
              {productImages.map((image, index) => (
                <button
                  key={image}
                  onClick={() => {
                    setActiveImage(image);
                    const matchingColor = product.colors?.find(
                      (color) => color.image === image || color.images?.includes(image),
                    );
                    if (matchingColor) setSelectedColor(matchingColor.name);
                  }}
                  aria-label={
                    "عرض صورة " +
                    (index + 1) +
                    " من " +
                    productImages.length +
                    " لـ " +
                    displayName
                  }
                  aria-pressed={activeImage === image}
                  className={
                    "cursor-pointer relative size-[76px] shrink-0 overflow-hidden rounded-lg border bg-gray-100 hover:brightness-95 transition " +
                    (activeImage === image
                      ? "border-gray-950 ring-1 ring-gray-950"
                      : "border-gray-300")
                  }
                >
                  <Image
                    src={image}
                    alt=""
                    fill
                    unoptimized
                    sizes="76px"
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col py-2">
          {category && (
            <p className="text-xs font-bold tracking-widest text-gray-500">
              BABABDO / {category.nameEn.toUpperCase()}
            </p>
          )}
          <h1 className="mt-3 text-3xl font-black max-[640px]:text-2xl">
            {displayName}
          </h1>
          {product.rating?.trim() && (<div className="mt-3 flex items-center gap-1 text-sm text-gray-600">
            <FiStar className="fill-amber-500 text-amber-500" />
            {product.rating} <span className="mr-1">تقييم العملاء</span>
          </div>)}
          <div className="mt-5 flex items-center gap-3">
            <strong className="text-2xl">EGP {money(product.price)}</strong>
            {product.oldPrice != null && (
              <del className="text-gray-400">EGP {money(product.oldPrice)}</del>
            )}
            {product.discount?.trim() && (
              <span className="rounded-full bg-gray-950 px-2.5 py-1 text-xs font-bold text-white">
                خصم {product.discount}
              </span>
            )}
          </div>
          {product.stock != null && <p className={`mt-2 text-sm font-semibold ${product.stock > 0 ? "text-gray-600" : "text-red-700"}`}>{product.stock > 0 ? `المتاح في المخزون: ${product.stock} قطعة` : "نفد المخزون"}</p>}
          {displayDescription?.trim() && <p className="mt-5 leading-7 text-gray-600">{displayDescription}</p>}
          {product.colors?.length ? (
            <fieldset className="mt-7">
              <legend className="mb-3 font-bold">اختار اللون</legend>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    title={color.name}
                    aria-label={`اللون ${color.name}`}
                    aria-pressed={selectedColor === color.name}
                    onClick={() => {
                      setSelectedColor(color.name);
                      setActiveImage(getProductColorImage(product, color.name));
                    }}
                    className={`cursor-pointer flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition hover:bg-gray-100 ${selectedColor === color.name ? "border-gray-950 ring-1 ring-gray-950" : "border-gray-300"}`}
                  >
                    <span
                      className="size-5 rounded-full border border-black/10"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}
          {product.sizes?.length ? (<div className="mt-7">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-bold">اختار المقاس</span>
              <span className="text-xs text-gray-500">{product.stock == null ? "متاح" : product.stock > 0 ? `متاح ${product.stock} قطعة` : "نفد المخزون"}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  aria-pressed={selectedSize === size}
                  className={`min-w-12 rounded-lg border px-4 py-2.5 text-sm font-bold transition ${selectedSize === size ? "cursor-pointer border-gray-950 bg-gray-950 text-white" : "border-gray-300 hover:border-gray-950"} hover:brightness-95`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>) : null}
          <div className="mt-5 flex items-center gap-3">
            <span className="font-bold">الكمية</span>
            <div className="flex items-center gap-4 rounded-full border border-gray-300 px-3 py-2">
              <button
                aria-label="تقليل الكمية"
                disabled={quantity <= 1}
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                className="cursor-pointer disabled:opacity-30 hover:brightness-95 transition"
              >
                <FiMinus className="size-4" />
              </button>
              <span className="min-w-4 text-center">{quantity}</span>
              <button
                aria-label="زيادة الكمية"
                onClick={() =>
                  setQuantity((current) => Math.min(quantityLimit, current + 1))
                }
                disabled={quantityLimit === 0 || quantity >= quantityLimit}
                className="cursor-pointer disabled:opacity-30 transition hover:brightness-95"
              >
                <FiPlus className="size-4" />
              </button>
            </div>
          </div>
          <button
            onClick={addToCartOnly}
            disabled={stockRemaining === 0}
            className="cursor-pointer mt-7 flex h-12 items-center justify-center gap-2 rounded-full bg-gray-950 font-bold text-white transition hover:bg-gray-700 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40 !text-white"
          >
            <FiShoppingCart />
            أضف للسلة
          </button>
          <button
            onClick={buyNow}
            disabled={stockRemaining === 0}
            className="cursor-pointer mt-2 flex h-12 items-center justify-center rounded-full border border-gray-950 font-bold text-gray-950 transition hover:bg-gray-100 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            اشتري الآن
          </button>
        </div>
      </section>

      {related.length > 0 && (<section className="mt-12 border-t border-gray-200 pt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">ممكن يعجبك كمان</h2>
          <Link href="/products" className="text-sm font-bold underline">
            كل المنتجات
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-4 max-[640px]:grid-cols-2">
          {related.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.id}`}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <div className="relative aspect-[1.05] bg-gray-100">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 44vw, 30vw"
                  className="object-contain p-2 transition group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <p className="font-bold">{item.name}</p>
                <p className="mt-1 text-sm">EGP {money(item.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>)}
    </main>
  );
}
