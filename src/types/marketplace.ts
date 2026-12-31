export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "picked_up"
  | "on_the_way"
  | "delivered"
  | "cancelled";

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number; // BDT (৳)
  image: string; // emoji placeholder or image URL
  category: string;
  kitchenName: string;
  rating: number;
  prepTimeMins: number;
  tags: string[];
  isAvailable?: boolean;
}

export interface CartItem {
  food: FoodItem;
  qty: number;
}

export interface OrderItem {
  foodId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Rider {
  name: string;
  phone?: string;
  rating?: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tip: number;
  total: number;
  deliveryAddress: string;
  phone?: string;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  rider?: Rider;
  placedAt: string; // ISO
  etaMins: number;
  /** true when this order only exists locally (API was unreachable) */
  isLocal?: boolean;
}
