import {
  SEED_FOODS,
  calcTotals,
  getLocalOrder,
  loadAvailability,
  loadLocalFoods,
  loadLocalOrders,
  saveAvailability,
  saveLocalFood,
  saveLocalOrder,
} from "@/src/lib/marketplace";
import { authHeaders } from "@/src/services/authHeaders";
import type {
  CartItem,
  CouponValidation,
  FoodItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Rider,
} from "@/src/types/marketplace";

/**
 * Marketplace API — backend module mounted at /api/v1/marketplace.
 * NEXT_PUBLIC_BASE_API should already include /api/v1 (same as other services).
 *
 * Seed catalogue + localStorage are ONLY an offline fallback for when the
 * API is unreachable; API data always wins when it responds.
 */

const BASE = process.env.NEXT_PUBLIC_BASE_API;

const mapFood = (f: any): FoodItem => ({
  id: String(f._id ?? f.id),
  name: f.name,
  description: f.description ?? "",
  price: f.price,
  image: f.image ?? "🍽️",
  category: f.category,
  kitchenName: f.kitchenName ?? "Home Kitchen",
  rating: f.rating ?? 4.5,
  ratingCount: f.ratingCount ?? f.reviewsCount ?? undefined,
  prepTimeMins: f.prepTimeMins ?? 20,
  tags: f.tags ?? [],
  isAvailable: f.isAvailable !== false,
  stock: f.stock === undefined ? null : f.stock,
  discountPercent: f.discountPercent ?? undefined,
  originalPrice: f.originalPrice ?? undefined,
});

const mapOrder = (o: any): Order => ({
  id: String(o._id ?? o.id),
  items: (o.items ?? []).map((i: any) => ({
    foodId: String(i.food ?? i.foodId),
    name: i.name,
    price: i.price,
    qty: i.qty,
    image: i.image,
  })),
  subtotal: o.subtotal ?? 0,
  discount: o.discount ?? 0,
  couponCode: o.couponCode || undefined,
  deliveryFee: o.deliveryFee ?? 0,
  tip: o.tip ?? 0,
  total: o.total ?? 0,
  deliveryAddress: o.deliveryAddress ?? "",
  phone: o.phone,
  deliveryInstructions: o.deliveryInstructions || undefined,
  paymentMethod: o.paymentMethod ?? "cash_on_delivery",
  paymentStatus: o.paymentStatus ?? "unpaid",
  deliveryCode: o.deliveryCode ? String(o.deliveryCode) : undefined,
  status: o.status,
  statusHistory: (o.statusHistory ?? []).map((h: any) => ({
    status: h.status,
    at: new Date(h.at).toISOString(),
  })),
  rider: o.rider?.name ? o.rider : undefined,
  review: o.review?.rating
    ? {
        rating: o.review.rating,
        comment: o.review.comment,
        at: o.review.at ? new Date(o.review.at).toISOString() : undefined,
      }
    : undefined,
  placedAt: new Date(o.placedAt ?? o.createdAt ?? Date.now()).toISOString(),
  etaMins: o.etaMins ?? 35,
});

export class MarketplaceApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (!BASE) throw new MarketplaceApiError("NEXT_PUBLIC_BASE_API is not set");
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(await authHeaders()),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new MarketplaceApiError(
      json?.message || `Marketplace API error (${res.status})`,
      res.status
    );
  }
  return json.data as T;
}

/** Only network failures / 5xx are "offline". Every 4xx is a real
 * answer from the server and must be surfaced, never masked by a
 * fake local fallback. */
const isUnreachable = (err: any) => !err?.status || err.status >= 500;

const isAuthError = (err: any) => err?.status === 401 || err?.status === 403;

export interface FoodQuery {
  search?: string;
  category?: string;
  /** Seller menu: include own unavailable foods (requires login). */
  includeUnavailable?: boolean;
}

export const getFoodItems = async (
  query: FoodQuery = {}
): Promise<{ foods: FoodItem[]; fromApi: boolean }> => {
  try {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.category && query.category !== "All")
      params.set("category", query.category);
    if (query.includeUnavailable) params.set("includeUnavailable", "true");
    const qs = params.toString();
    const data = await api<any[]>(`/marketplace/foods${qs ? `?${qs}` : ""}`);
    return { foods: data.map(mapFood), fromApi: true };
  } catch {
    // Offline fallback: locally added foods + seed catalogue, filtered locally.
    const availability = loadAvailability();
    let foods = [...loadLocalFoods(), ...SEED_FOODS].map((f) =>
      f.id in availability ? { ...f, isAvailable: availability[f.id] } : f
    );
    if (query.category && query.category !== "All")
      foods = foods.filter((f) => f.category === query.category);
    if (query.search) {
      const q = query.search.toLowerCase();
      foods = foods.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q) ||
          f.kitchenName.toLowerCase().includes(q)
      );
    }
    return { foods, fromApi: false };
  }
};

/* ---------------- coupons ---------------- */

const OFFLINE_COUPONS: Record<
  string,
  { pct?: number; cap?: number; flat?: number; minSubtotal?: number }
> = {
  SAVORIA10: { pct: 10, cap: 150 },
  FIRST50: { flat: 50, minSubtotal: 300 },
};

export const validateCoupon = async (
  code: string,
  subtotal: number
): Promise<CouponValidation> => {
  const normalized = code.trim().toUpperCase();
  try {
    const data = await api<any>("/marketplace/coupons/validate", {
      method: "POST",
      body: JSON.stringify({ code: normalized, subtotal }),
    });
    return {
      valid: !!data.valid,
      discount: data.discount ?? 0,
      message: data.message ?? (data.valid ? "Coupon applied" : "Invalid coupon"),
    };
  } catch (err: any) {
    if (!isUnreachable(err)) {
      return { valid: false, discount: 0, message: err?.message || "Invalid coupon" };
    }
    const coupon = OFFLINE_COUPONS[normalized];
    if (!coupon)
      return { valid: false, discount: 0, message: "Invalid coupon code (offline mode)" };
    if (subtotal < (coupon.minSubtotal ?? 0)) {
      return {
        valid: false,
        discount: 0,
        message: `This coupon needs a minimum subtotal of ৳${coupon.minSubtotal} (offline mode)`,
      };
    }
    const discount = Math.min(
      coupon.flat ?? Math.round((subtotal * (coupon.pct ?? 0)) / 100),
      coupon.cap ?? Number.POSITIVE_INFINITY,
      subtotal
    );
    return {
      valid: true,
      discount,
      message: `${normalized} applied — ৳${discount} off (offline mode)`,
    };
  }
};

/* ---------------- orders ---------------- */

export interface PlaceOrderInput {
  cart: CartItem[];
  tipPercent: number;
  customTip?: number | null;
  deliveryAddress: string;
  phone?: string;
  paymentMethod?: PaymentMethod;
  couponCode?: string;
  /** client-computed discount, used only for the offline fallback total */
  discount?: number;
  deliveryInstructions?: string;
}

export const placeOrder = async (input: PlaceOrderInput): Promise<Order> => {
  const totals = calcTotals(
    input.cart,
    input.tipPercent,
    input.customTip,
    input.discount ?? 0
  );
  const paymentMethod = input.paymentMethod ?? "cash_on_delivery";
  try {
    const data = await api<any>("/marketplace/orders", {
      method: "POST",
      body: JSON.stringify({
        items: input.cart.map((i) => ({ foodId: i.food.id, qty: i.qty })),
        deliveryAddress: input.deliveryAddress,
        phone: input.phone ?? "",
        tip: totals.tip, // server recomputes subtotal/fee/discount/total
        paymentMethod,
        couponCode: input.couponCode || undefined,
        deliveryInstructions: input.deliveryInstructions || undefined,
      }),
    });
    return mapOrder(data);
  } catch (err: any) {
    // Surface every 4xx (validation, auth, unavailable, coupon, stock…).
    // The fake local order is only for network failure / 5xx.
    if (err?.status && err.status >= 400 && err.status < 500) {
      throw err;
    }
    const now = new Date();
    const order: Order = {
      id: `local-${now.getTime()}`,
      items: input.cart.map((i) => ({
        foodId: i.food.id,
        name: i.food.name,
        price: i.food.price,
        qty: i.qty,
        image: i.food.image.startsWith("http") ? undefined : i.food.image,
      })),
      ...totals,
      couponCode: input.couponCode || undefined,
      deliveryAddress: input.deliveryAddress,
      phone: input.phone,
      deliveryInstructions: input.deliveryInstructions || undefined,
      paymentMethod,
      paymentStatus: "unpaid",
      deliveryCode: String(Math.floor(1000 + Math.random() * 9000)),
      status: "placed",
      statusHistory: [{ status: "placed", at: now.toISOString() }],
      placedAt: now.toISOString(),
      etaMins: 35,
      isLocal: true,
    };
    saveLocalOrder(order);
    return order;
  }
};

export const getMyOrders = async (): Promise<{
  orders: Order[];
  fromApi: boolean;
}> => {
  try {
    const data = await api<any[]>("/marketplace/orders/my");
    const apiOrders = data.map(mapOrder);
    const local = loadLocalOrders().filter(
      (o) => !apiOrders.some((a) => a.id === o.id)
    );
    return {
      orders: [...apiOrders, ...local].sort(
        (a, b) => +new Date(b.placedAt) - +new Date(a.placedAt)
      ),
      fromApi: true,
    };
  } catch (err: any) {
    if (isAuthError(err)) throw err;
    return { orders: loadLocalOrders(), fromApi: false };
  }
};

export const getOrderTracking = async (id: string): Promise<Order | null> => {
  if (id.startsWith("local-")) return getLocalOrder(id) ?? null;
  try {
    const data = await api<any>(`/marketplace/orders/${id}`);
    return mapOrder(data);
  } catch (err: any) {
    if (isAuthError(err)) throw err;
    return getLocalOrder(id) ?? null;
  }
};

const updateLocalOrder = (id: string, patch: Partial<Order>): Order => {
  const order = getLocalOrder(id);
  if (!order) throw new Error("Order not found");
  const updated = { ...order, ...patch };
  saveLocalOrder(updated);
  return updated;
};

export const addTip = async (id: string, amount: number): Promise<Order> => {
  if (id.startsWith("local-")) {
    const order = getLocalOrder(id);
    if (!order) throw new Error("Order not found");
    return updateLocalOrder(id, {
      tip: order.tip + amount,
      total: order.total + amount,
    });
  }
  const data = await api<any>(`/marketplace/orders/${id}/tip`, {
    method: "PATCH",
    body: JSON.stringify({ amount }),
  });
  return mapOrder(data);
};

export interface StatusUpdateOptions {
  deliveryCode?: string;
  rider?: Rider;
}

/** Advance/set status via the real PATCH endpoint (seller + demo controls). */
export const advanceOrderStatus = async (
  id: string,
  status: OrderStatus,
  options: StatusUpdateOptions = {}
): Promise<Order> => {
  // Only send a rider when the caller actually provided one — never
  // overwrite an assigned rider with a fake demo rider on picked_up.
  const rider = options.rider;
  if (id.startsWith("local-")) {
    const order = getLocalOrder(id);
    if (!order) throw new Error("Order not found");
    return updateLocalOrder(id, {
      status,
      rider: rider ?? order.rider,
      paymentStatus:
        status === "delivered" && order.paymentMethod === "cash_on_delivery"
          ? "paid"
          : (status === "cancelled" || status === "rejected") &&
              order.paymentStatus === "paid"
            ? "refunded"
            : order.paymentStatus,
      statusHistory: order.statusHistory.some((h) => h.status === status)
        ? order.statusHistory
        : [...order.statusHistory, { status, at: new Date().toISOString() }],
    });
  }
  const data = await api<any>(`/marketplace/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      status,
      deliveryCode: options.deliveryCode,
      rider,
    }),
  });
  return mapOrder(data);
};

export const cancelOrder = async (id: string): Promise<Order> => {
  if (id.startsWith("local-")) {
    const order = getLocalOrder(id);
    if (!order) throw new Error("Order not found");
    return updateLocalOrder(id, {
      status: "cancelled",
      paymentStatus: order.paymentStatus === "paid" ? "refunded" : order.paymentStatus,
      statusHistory: [
        ...order.statusHistory,
        { status: "cancelled", at: new Date().toISOString() },
      ],
    });
  }
  const data = await api<any>(`/marketplace/orders/${id}/cancel`, {
    method: "POST",
  });
  return mapOrder(data);
};

export const submitReview = async (
  id: string,
  rating: number,
  comment?: string
): Promise<Order> => {
  if (id.startsWith("local-")) {
    return updateLocalOrder(id, {
      review: { rating, comment, at: new Date().toISOString() },
    });
  }
  const data = await api<any>(`/marketplace/orders/${id}/review`, {
    method: "POST",
    body: JSON.stringify({ rating, comment: comment || undefined }),
  });
  return data?.status ? mapOrder(data) : ((await getOrderTracking(id)) as Order);
};

/* ---------------- Stripe payments ---------------- */

export interface PaymentIntentResult {
  clientSecret: string;
  amount?: number;
  currency?: string;
}

/** Throws MarketplaceApiError with status 503 when Stripe isn't configured. */
export const createOrderPaymentIntent = async (
  id: string
): Promise<PaymentIntentResult> => {
  const data = await api<any>(`/marketplace/orders/${id}/payment-intent`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  return {
    clientSecret: data.clientSecret,
    amount: data.amount,
    currency: data.currency ?? "bdt",
  };
};

export const createTipPaymentIntent = async (
  id: string,
  amount: number
): Promise<PaymentIntentResult> => {
  const data = await api<any>(`/marketplace/orders/${id}/tip/payment-intent`, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
  return {
    clientSecret: data.clientSecret,
    amount: data.amount ?? amount,
    currency: data.currency ?? "bdt",
  };
};

/**
 * Stripe redirect payments (e.g. bank auth) return to the same page
 * with ?payment_intent=…&redirect_status=… — remember which order/kind
 * was being paid so the return handler can confirm it server-side.
 */
export interface PendingPaymentReturn {
  orderId: string;
  kind: "order" | "tip";
  tipAmount?: number;
}

const PENDING_PAYMENT_KEY = "savoria-pending-payment";

export const savePendingPaymentReturn = (info: PendingPaymentReturn) => {
  try {
    window.sessionStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(info));
  } catch {
    /* storage blocked — return handler falls back to order payment */
  }
};

export const takePendingPaymentReturn = (): PendingPaymentReturn | null => {
  try {
    const raw = window.sessionStorage.getItem(PENDING_PAYMENT_KEY);
    window.sessionStorage.removeItem(PENDING_PAYMENT_KEY);
    return raw ? (JSON.parse(raw) as PendingPaymentReturn) : null;
  } catch {
    return null;
  }
};

export const confirmOrderPayment = async (
  id: string,
  input: { paymentIntentId: string; type?: "tip"; amount?: number }
): Promise<Order> => {
  const data = await api<any>(`/marketplace/orders/${id}/confirm-payment`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data?.status ? mapOrder(data) : ((await getOrderTracking(id)) as Order);
};

/* ---------------- seller ---------------- */

export const getSellerOrders = async (): Promise<{
  orders: Order[];
  fromApi: boolean;
  error?: string;
}> => {
  try {
    const data = await api<any[]>("/marketplace/orders/seller");
    return { orders: data.map(mapOrder), fromApi: true };
  } catch (err: any) {
    if (isAuthError(err)) throw err;
    // Offline: local orders act as the incoming queue so the dashboard works.
    return {
      orders: loadLocalOrders(),
      fromApi: false,
      error: err?.message,
    };
  }
};

export const assignRider = async (
  id: string,
  rider: { name?: string; phone?: string }
): Promise<Order> => {
  if (id.startsWith("local-")) {
    return updateLocalOrder(id, {
      rider: {
        name: rider.name || "Rahim Uddin",
        phone: rider.phone || "01XXXXXXXXX",
        rating: 4.9,
      },
    });
  }
  const data = await api<any>(`/marketplace/orders/${id}/assign-rider`, {
    method: "PATCH",
    body: JSON.stringify(rider),
  });
  return data?.status ? mapOrder(data) : ((await getOrderTracking(id)) as Order);
};

export interface AddFoodInput {
  name: string;
  price: number;
  category: string;
  description?: string;
  image?: string;
  prepTimeMins?: number;
  kitchenName?: string;
  tags?: string[];
  stock?: number | null;
}

export const addFood = async (input: AddFoodInput): Promise<FoodItem> => {
  try {
    const data = await api<any>("/marketplace/foods", {
      method: "POST",
      // Backend requires kitchenName; default sensibly if the form
      // didn't supply one.
      body: JSON.stringify({
        ...input,
        kitchenName: input.kitchenName?.trim() || "My Kitchen",
      }),
    });
    return mapFood(data);
  } catch (err: any) {
    if (err?.status && err.status < 500 && !isUnreachable(err)) throw err;
    const food: FoodItem = {
      id: `local-food-${Date.now()}`,
      name: input.name,
      description: input.description ?? "",
      price: input.price,
      image: input.image || "🍽️",
      category: input.category,
      kitchenName: input.kitchenName || "My Kitchen",
      rating: 5,
      ratingCount: 0,
      prepTimeMins: input.prepTimeMins ?? 20,
      tags: input.tags ?? [],
      isAvailable: true,
      stock: input.stock ?? null,
    };
    saveLocalFood(food);
    return food;
  }
};

export const setFoodAvailability = async (
  id: string,
  isAvailable: boolean
): Promise<void> => {
  if (id.startsWith("local-food-") || id.startsWith("seed-")) {
    saveAvailability(id, isAvailable);
    const local = loadLocalFoods().find((f) => f.id === id);
    if (local) saveLocalFood({ ...local, isAvailable });
    return;
  }
  try {
    await api<any>(`/marketplace/foods/${id}/availability`, {
      method: "PATCH",
      body: JSON.stringify({ isAvailable }),
    });
  } catch (err: any) {
    if (!isUnreachable(err)) throw err;
    saveAvailability(id, isAvailable);
  }
};
