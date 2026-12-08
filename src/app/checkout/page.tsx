import type { Metadata } from "next";
import CheckoutPageView from "../../components/checkout-page-view";

export const metadata: Metadata = {
  title: "إتمام الطلب",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutPageView />;
}
