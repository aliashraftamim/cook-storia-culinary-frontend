export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready_for_pickup"
  | "picked_up"
  | "on_the_way"
  | "delivered"
  | "cancelled"
  | "rejected";

export type PaymentMethod = "cash_on_delivery" | "card";
export type PaymentStatus = "unpaid" | "paid" | "refunded";

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number; // BDT (৳)
  image: string; // emoji placeholder or image URL
  category: string;
  kitchenName: string;
  rating: number;
  ratingCount?: number;
  prepTimeMins: number;
  tags: string[];
  isAvailable?: boolean;
  /** null/undefined = unlimited */
  stock?: number | null;
  discountPercent?: number;
  originalPrice?: number;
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
  image?: string;
}

export interface Rider {
  name: string;
  phone?: string;
  rating?: number;
}

export interface OrderReview {
  rating: number;
  comment?: string;
  at?: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  tip: number;
  total: number;
  deliveryAddress: string;
  phone?: string;
  deliveryInstructions?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  /** 4-digit code the customer shares with the rider on delivery */
  deliveryCode?: string;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  rider?: Rider;
  review?: OrderReview;
  placedAt: string; // ISO
  etaMins: number;
  /** true when this order only exists locally (API was unreachable) */
  isLocal?: boolean;
}

export interface CouponValidation {
  valid: boolean;
  discount: number;
  message: string;
}
