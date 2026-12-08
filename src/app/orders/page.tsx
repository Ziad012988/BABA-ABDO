import type { Metadata } from "next";
import MyOrdersView from "../../components/my-orders-view";

export const metadata: Metadata = {
  title: "طلباتي",
  robots: { index: false, follow: false },
};

export default function MyOrdersPage() {
  return <MyOrdersView />;
}
