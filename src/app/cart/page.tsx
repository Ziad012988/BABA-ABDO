import type { Metadata } from "next";
import CartPageView from "../../components/cart-page-view";

export const metadata: Metadata = {
  title: "سلة التسوق",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return <CartPageView />;
}
