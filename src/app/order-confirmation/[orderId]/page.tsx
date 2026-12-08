import type { Metadata } from "next";
import OrderConfirmationView from "../../../components/order-confirmation-view";

export const metadata: Metadata = {
  title: "تأكيد الطلب",
  robots: { index: false, follow: false },
};

type OrderConfirmationPageProps = { params: Promise<{ orderId: string }> };

export default async function OrderConfirmationPage({ params }: OrderConfirmationPageProps) {
  const { orderId } = await params;
  return <OrderConfirmationView orderId={orderId} />;
}
