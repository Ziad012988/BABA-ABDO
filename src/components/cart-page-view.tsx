"use client";

import Link from "next/link";
import Image from "next/image";
import {
  FiArrowLeft,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
} from "react-icons/fi";
import { getProductColorImage, getProductColorName } from "../data/store-data";
import { useStore } from "./store-provider";
import ColorSwatch from "./color-swatch";

const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);

export default function CartPageView() {
  const { cart, cartTotal, updateQuantity, removeFromCart, clearCart } =
    useStore();
  const productQuantities = new Map<string, number>();
  for (const line of cart) {
    productQuantities.set(line.product.id, (productQuantities.get(line.product.id) ?? 0) + line.quantity);
  }
  return (
    <main
      className="mx-auto min-h-[65vh] max-w-[1180px] px-6 py-10 max-[640px]:px-4 max-[640px]:py-6"
      dir="rtl"
    >
      <Link
        href="/#products"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-950"
      >
        <FiArrowLeft className="rotate-180" />
        كمّل تسوق
      </Link>
      <h1 className="mb-7 mt-4 text-3xl font-black max-[640px]:text-2xl">
        سلة التسوق{" "}
        <span className="text-base font-normal text-gray-500">
          ({cart.reduce((sum, line) => sum + line.quantity, 0)})
        </span>
      </h1>
      {!cart.length ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-100 px-5 py-16 text-center">
          <FiShoppingBag className="mx-auto size-12 text-gray-400" />
          <h2 className="mt-4 text-xl font-bold">سلتك فاضية</h2>
          <p className="mt-2 text-sm text-gray-600">
            اكتشف قطع BABABDO واختار اللي يناسبك.
          </p>
          <Link
            href="/#products"
            className="mt-5 inline-flex rounded-full bg-gray-950 px-6 py-3 text-sm font-bold text-white hover:brightness-95 transition !text-white"
          >
            عرض المنتجات
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-7 max-[800px]:grid-cols-1">
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="flex justify-between border-b border-gray-200 px-5 py-4">
              <h2 className="font-bold">منتجاتك</h2>
              <button
                onClick={clearCart}
                className="cursor-pointer text-xs font-semibold text-gray-500 hover:text-red-700 hover:brightness-95 transition"
              >
                إفراغ السلة
              </button>
            </div>
            {cart.map(({ product, size, color, quantity }) => (
              <article
                key={`${product.id}-${size}-${color ?? ""}`}
                className="flex gap-4 border-b border-gray-100 p-4 last:border-0 max-[480px]:gap-3 max-[480px]:p-3"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="relative size-28 shrink-0 overflow-hidden rounded-xl bg-gray-100 max-[480px]:size-24"
                >
                  <Image
                    src={getProductColorImage(product, color)}
                    alt={getProductColorName(product, color)}
                    fill
                    unoptimized
                    sizes="112px"
                    className="object-contain p-1"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${product.id}`}
                        className="font-bold hover:underline"
                      >
                        {getProductColorName(product, color)}
                      </Link>
                      <p className="mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-2">{size && `المقاس: ${size}`}<ColorSwatch color={color}/></span>
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(product.id, size, color)}
                      aria-label={`حذف ${getProductColorName(product, color)}`}
                      className="cursor-pointer self-start text-gray-500 hover:text-red-700 hover:brightness-95 transition"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm">
                      EGP {money(product.price * quantity)}
                    </strong>
                    <div className="flex items-center gap-3 rounded-full border border-gray-300 px-2.5 py-1.5">
                      <button
                        aria-label="تقليل العدد"
                        onClick={() =>
                          updateQuantity(product.id, size, quantity - 1, color)
                        }
                        className="cursor-pointer transition hover:brightness-95"
                      >
                        <FiMinus className="size-3" />
                      </button>
                      <span className="min-w-4 text-center text-xs">
                        {quantity}
                      </span>
                      <button
                        aria-label="زيادة العدد"
                        disabled={product.stock != null && (productQuantities.get(product.id) ?? 0) >= product.stock}
                        onClick={() =>
                          updateQuantity(product.id, size, quantity + 1, color)
                        }
                        className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-30 transition hover:brightness-95"
                      >
                        <FiPlus className="size-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <aside className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-lg font-bold">ملخص الطلب</h2>
            <div className="mt-5 flex justify-between text-sm">
              <span>قيمة المنتجات</span>
              <span>EGP {money(cartTotal)}</span>
            </div>
            <div className="my-4 border-t border-gray-200" />
            <div className="flex justify-between text-lg font-extrabold">
              <span>الإجمالي</span>
              <span>EGP {money(cartTotal)}</span>
            </div>
            <Link
              href="/checkout"
              className="mt-5 flex h-12 items-center justify-center rounded-full bg-gray-950 font-bold text-white transition hover:bg-gray-700 !text-white"
            >
              إتمام الطلب
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
