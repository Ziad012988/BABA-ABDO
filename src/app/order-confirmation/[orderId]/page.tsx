import OrderConfirmationView from "../../../components/order-confirmation-view";

type OrderConfirmationPageProps = { params: Promise<{ orderId: string }> };

export default async function OrderConfirmationPage({ params }: OrderConfirmationPageProps) {
  const { orderId } = await params;
  return <OrderConfirmationView orderId={orderId} />;
}
