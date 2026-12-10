export type OrderLine = {
  productId: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color?: string;
  quantity: number;
};

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "تم الطلب",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};
export const ORDER_STATUS_CLASSES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  processing: "bg-blue-100 text-blue-900",
  shipped: "bg-indigo-100 text-indigo-900",
  delivered: "bg-green-100 text-green-900",
  cancelled: "bg-red-100 text-red-900",
};

export type StoreOrder = {
  id: string;
  status?: OrderStatus;
  createdAt: string;
  customer: { name: string; phone: string; city: string; address: string; notes: string };
  paymentMethod: "cash_on_delivery";
  lines: OrderLine[];
  subtotal: number;
  shipping: number | null;
  total: number | null;
};

export const ORDERS_STORAGE_KEY = "bababdo-orders-v1";
