export type OrderLine = {
  productId: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color?: string;
  quantity: number;
};

export type StoreOrder = {
  id: string;
  createdAt: string;
  customer: { name: string; phone: string; city: string; address: string; notes: string };
  paymentMethod: "cash_on_delivery";
  lines: OrderLine[];
  subtotal: number;
  shipping: number | null;
  total: number | null;
};

export const ORDERS_STORAGE_KEY = "bababdo-orders-v1";
