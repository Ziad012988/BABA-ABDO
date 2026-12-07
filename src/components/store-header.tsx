"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiHeadphones,
  FiHeart,
  FiMenu,
  FiShoppingCart,
  FiTruck,
  FiUser,
  FiX,
} from "react-icons/fi";
import { useStore } from "./store-provider";

const links = [
  { label: "الرئيسية", href: "/" },
  { label: "المنتجات", href: "/products" },
  { label: "من نحن", href: "/#about" },
  { label: "اتصل بنا", href: "/#footer" },
];

export default function StoreHeader() {
  const pathname = usePathname();
  const [currentHash, setCurrentHash] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateHash = () => setCurrentHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, [pathname]);

  function isLinkActive(href: string) {
    if (href.startsWith("/#")) return pathname === "/" && currentHash === href.slice(1);
    if (href === "/") return pathname === "/" && !currentHash;
    return pathname === href || pathname.startsWith(href + "/");
  }

  const {
    cartCount,
    favorites,
    setShowFavorites,
    setActiveCategory,
  } = useStore();

  return (
    <header
      className="relative z-30 w-full bg-gray-200  font-[Arial,Tahoma,sans-serif] text-[#111]"
      dir="rtl"
    >

      <div className="grid h-[78px] grid-cols-3 items-center bg-gray-200 px-[3.2%] max-[1150px]:px-[2%] max-[900px]:h-[66px] max-[900px]:grid-cols-[44px_minmax(0,1fr)_auto] max-[900px]:gap-[10px] max-[900px]:px-4 max-[390px]:gap-[5px] max-[390px]:px-[10px]">
        <button
          className={`cursor-pointer hidden size-10 items-center justify-center rounded-full border shadow-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-700 max-[900px]:col-start-1 max-[900px]:row-start-1 max-[900px]:inline-flex ${menuOpen ? "border-gray-950 bg-gray-950 text-white hover:bg-gray-800 hover:text-white" : "border-gray-400 bg-gray-100 text-[#111] hover:bg-gray-300 hover:text-gray-950"}`}
          aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={menuOpen}
          onClick={() => {
            setMenuOpen(!menuOpen);
          }}
        >
          {menuOpen ? (
            <FiX className={`size-5 stroke-[2.2] ${menuOpen ? "!text-white" : ""}`} />
          ) : (
            <FiMenu className={`size-[22px] stroke-[2.2] ${menuOpen ? "!text-white" : ""}`} />
          )}
        </button>
        <nav
          className={`flex items-center justify-evenly gap-1 whitespace-nowrap max-[900px]:absolute max-[900px]:inset-x-0 max-[900px]:top-[97px] max-[900px]:z-40 max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-0 max-[900px]:border-t max-[900px]:border-gray-300 max-[900px]:bg-gray-100 max-[900px]:px-5 max-[900px]:pb-4 max-[900px]:pt-[10px] max-[900px]:shadow-[0_8px_16px_#00000012] ${menuOpen ? "max-[900px]:!flex" : "max-[900px]:!hidden"}`}
          aria-label="التنقل الرئيسي"
        >
          {links.map((link) => (
            <Link
              key={link.label}
              aria-current={isLinkActive(link.href) ? "page" : undefined}
              className={`flex h-10 items-center justify-center gap-1 rounded-full px-4 text-[13px] font-bold no-underline transition max-[1150px]:text-xs max-[900px]:h-11 max-[900px]:justify-start max-[900px]:rounded-xl max-[900px]:border-b max-[900px]:border-gray-300 max-[900px]:px-3 max-[900px]:text-sm ${isLinkActive(link.href) ? "bg-gray-950 !text-white shadow-sm hover:!bg-gray-800 hover:!text-white max-[900px]:!bg-gray-950 max-[900px]:!text-white" : "text-[#111] hover:bg-gray-300 hover:text-gray-950"}`}
              href={link.href}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/"
          className="mx-auto flex w-full max-w-[190px] items-center justify-center max-[900px]:col-start-2 max-[900px]:row-start-1 max-[900px]:w-[150px] max-[900px]:max-w-full max-[390px]:w-32"
          aria-label="BABABDO - الرئيسية"
        >
          <Image
            src="/bababdo-navbar-logo.png"
            alt="BABABDO"
            width={916}
            height={280}
            priority
            className="block h-auto w-full object-contain"
          />
        </Link>
        <div className="flex items-center justify-start gap-5 [direction:ltr] max-[900px]:col-start-3 max-[900px]:row-start-1 max-[900px]:justify-end max-[900px]:gap-[10px] max-[390px]:gap-[7px]">
                    <Link
            href="/cart"
            aria-label={`سلة التسوق، ${cartCount} قطعة`}
            aria-current={isLinkActive("/cart") ? "page" : undefined}
            className={`relative flex size-9 items-center justify-center rounded-full transition-colors duration-200 ${isLinkActive("/cart") ? "bg-gray-950 text-white hover:bg-gray-800 hover:text-white" : "text-[#111] hover:bg-gray-300 hover:text-gray-950"}`}
          >
            <FiShoppingCart className={`size-6 [stroke-width:1.8] ${isLinkActive("/cart") ? "!text-white" : ""}`} />
            <i className={`absolute -right-0.5 top-0 grid size-[17px] place-items-center rounded-full text-[10px] not-italic ${isLinkActive("/cart") ? "bg-white text-gray-950" : "bg-gray-950 text-white"}`}>
              {cartCount}
            </i>
          </Link>
          <Link
            href="/favorites"
            aria-label={`المفضلة، ${favorites.length} قطعة`}
            aria-current={isLinkActive("/favorites") ? "page" : undefined}
            className={`relative flex size-9 items-center justify-center rounded-full transition-colors duration-200 max-[390px]:hidden ${isLinkActive("/favorites") ? "bg-gray-950 text-white hover:bg-gray-800 hover:text-white" : "text-[#111] hover:bg-gray-300 hover:text-gray-950"}`}
          >
            <FiHeart className={`size-6 [stroke-width:1.8] ${isLinkActive("/favorites") ? "!text-white" : ""}`} />
            {favorites.length > 0 && (
              <i className={`absolute -right-0.5 top-0 grid size-[17px] place-items-center rounded-full text-[10px] not-italic ${isLinkActive("/favorites") ? "bg-white text-gray-950" : "bg-gray-950 text-white"}`}>
                {favorites.length}
              </i>
            )}
          </Link>
          <Link
            className={`flex size-9 items-center justify-center rounded-full transition-colors duration-200 ${isLinkActive("/orders") ? "bg-gray-950 text-white hover:bg-gray-800 hover:text-white" : "text-[#111] hover:bg-gray-300 hover:text-gray-950"}`}
            href="/orders"
            aria-current={isLinkActive("/orders") ? "page" : undefined}
            aria-label="طلباتي"
          >
            <FiUser className={`size-6 [stroke-width:1.8] ${isLinkActive("/orders") ? "!text-white" : ""}`} />
          </Link>
        </div>
      </div>
    </header>
  );
}
