"use client";

import Image from "next/image";
import Link from "next/link";
import { FiMinus, FiPlus, FiShoppingBag, FiTrash2, FiX } from "react-icons/fi";
import { getProductColorImage, getProductColorName } from "../data/store-data";
import { useStore } from "./store-provider";

const money = (amount: number) => new Intl.NumberFormat("en-EG").format(amount);

export default function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useStore();
  if (!cartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-start bg-black/50"
      dir="rtl"
    >
      <button
        onClick={() => setCartOpen(false)}
        aria-label="إغلاق السلة"
        className="absolute inset-0 cursor-default"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="relative flex h-full w-full max-w-[470px] flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 id="cart-title" className="text-xl font-extrabold">
              سلة التسوق
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {cart.length
                ? `${cart.reduce((sum, line) => sum + line.quantity, 0)} قطعة`
                : "لسه مفيش منتجات في السلة"}
            </p>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            aria-label="إغلاق"
            className="cursor-pointer grid size-10 place-items-center rounded-full bg-gray-100 hover:bg-gray-200 hover:brightness-95 transition"
          >
            <FiX className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {cart.length ? (
            cart.map(({ product, size, color, quantity }) => (
              <article
                key={`${product.id}-${size}-${color ?? ""}`}
                className="flex gap-3 border-b border-gray-100 py-4"
              >
                <Link
                  href={`/products/${product.id}`}
                  onClick={() => setCartOpen(false)}
                  className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-gray-100"
                >
                  <Image
                    src={getProductColorImage(product, color)}
                    alt={getProductColorName(product, color)}
                    fill
                    sizes="96px"
                    className="object-contain p-1"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${product.id}`}
                      onClick={() => setCartOpen(false)}
                      className="font-bold hover:underline"
                    >
                      {getProductColorName(product, color)}
                    </Link>
                    <button
                      onClick={() => removeFromCart(product.id, size, color)}
                      aria-label={`حذف ${getProductColorName(product, color)}`}
                      className="cursor-pointer text-gray-500 hover:text-red-700 hover:brightness-95 transition"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                  {(size || color) && (
                        <p className="mt-1 text-xs text-gray-500">{[size && `المقاس: ${size}`, color && `اللون: ${color}`].filter(Boolean).join(" · ")}</p>
                      )}
                  <div className="mt-3 flex items-center justify-between">
                    <strong>EGP {money(product.price * quantity)}</strong>
                    <div className="flex items-center gap-2 rounded-full border border-gray-300 px-2 py-1">
                      <button
                        aria-label="تقليل العدد"
                        onClick={() =>
                          updateQuantity(product.id, size, quantity - 1, color)
                        }
                       className="cursor-pointer transition hover:brightness-95">
                        <FiMinus className="size-3" />
                      </button>
                      <span className="min-w-4 text-center text-xs">
                        {quantity}
                      </span>
                      <button
                        aria-label="زيادة العدد"
                        onClick={() =>
                          updateQuantity(product.id, size, quantity + 1, color)
                        }
                       className="cursor-pointer transition hover:brightness-95">
                        <FiPlus className="size-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <FiShoppingBag className="size-12 text-gray-400" />
              <p className="mt-4 text-lg font-bold">السلة فاضية</p>
              <p className="mt-1 text-sm text-gray-500">
                اختار قطعة من أحدث المنتجات وابدأ التسوق.
              </p>
              <button
                onClick={() => setCartOpen(false)}
                className="cursor-pointer mt-5 rounded-full bg-gray-950 px-5 py-3 text-sm font-bold text-white hover:brightness-95 transition !text-white"
              >
                كمّل تسوق
              </button>
            </div>
          )}
        </div>

        {!!cart.length && (
          <div className="border-t border-gray-200 px-5 py-4">
            <div className="flex justify-between text-lg font-extrabold">
              <span>قيمة المنتجات</span>
              <span>EGP {money(cartTotal)}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              الشحن مجاني للطلبات فوق 999 جنيه، وتُحدد تكلفة الشحن للطلبات الأقل
              قبل التأكيد.
            </p>
            <Link
              href="/cart"
              onClick={() => setCartOpen(false)}
              className="mt-3 flex h-10 items-center justify-center rounded-full border border-gray-300 text-sm font-bold transition hover:bg-gray-100"
            >
              عرض السلة
            </Link>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="mt-2 flex h-12 items-center justify-center rounded-full bg-gray-950 text-sm font-bold text-white transition hover:bg-gray-700 !text-white"
            >
              إتمام الطلب
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
