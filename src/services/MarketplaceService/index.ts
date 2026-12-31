import {
  SEED_FOODS,
  calcTotals,
  getLocalOrder,
  loadLocalOrders,
  saveLocalOrder,
} from "@/src/lib/marketplace";
import { authHeaders } from "@/src/services/authHeaders";
import type {
  CartItem,
  FoodItem,
  Order,
  OrderStatus,
} from "@/src/types/marketplace";

/**
 * Marketplace API — backend module: cookstoria-backend
 * src/app/modules/Marketplace, mounted at /api/v1/marketplace.
 * NEXT_PUBLIC_BASE_API should already include /api/v1 (same as other services).
 *
 * The seed catalogue + localStorage are ONLY an offline fallback for when
 * the API is unreachable (e.g. backend not deployed yet); API data always
 * wins when it responds.
 */

const BASE = process.env.NEXT_PUBLIC_BASE_API;

const mapFood = (f: any): FoodItem => ({
  id: String(f._id ?? f.id),
  name: f.name,
  description: f.description ?? "",
  price: f.price,
  image: f.image ?? "🍽️",
  category: f.category,
  kitchenName: f.kitchenName,
  rating: f.rating ?? 4.5,
  prepTimeMins: f.prepTimeMins ?? 20,
  tags: f.tags ?? [],
  isAvailable: f.isAvailable !== false,
});

const mapOrder = (o: any): Order => ({
  id: String(o._id ?? o.id),
  items: (o.items ?? []).map((i: any) => ({
    foodId: String(i.food ?? i.foodId),
    name: i.name,
    price: i.price,
    qty: i.qty,
  })),
  subtotal: o.subtotal,
  deliveryFee: o.deliveryFee,
  tip: o.tip ?? 0,
  total: o.total,
  deliveryAddress: o.deliveryAddress,
  phone: o.phone,
  status: o.status,
  statusHistory: (o.statusHistory ?? []).map((h: any) => ({
    status: h.status,
    at: new Date(h.at).toISOString(),
  })),
  rider: o.rider?.name ? o.rider : undefined,
  placedAt: new Date(o.placedAt ?? o.createdAt).toISOString(),
  etaMins: o.etaMins ?? 35,
});

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (!BASE) throw new Error("NEXT_PUBLIC_BASE_API is not set");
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
    throw new Error(json?.message || `Marketplace API error (${res.status})`);
  }
  return json.data as T;
}

export interface FoodQuery {
  search?: string;
  category?: string;
}

export const getFoodItems = async (
  query: FoodQuery = {}
): Promise<{ foods: FoodItem[]; fromApi: boolean }> => {
  try {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.category && query.category !== "All")
      params.set("category", query.category);
    const qs = params.toString();
    const data = await api<any[]>(`/marketplace/foods${qs ? `?${qs}` : ""}`);
    return { foods: data.map(mapFood), fromApi: true };
  } catch {
    // Offline fallback: seed catalogue, filtered locally.
    let foods = SEED_FOODS;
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

export interface PlaceOrderInput {
  cart: CartItem[];
  tipPercent: number;
  customTip?: number | null;
  deliveryAddress: string;
  phone?: string;
}

export const placeOrder = async (input: PlaceOrderInput): Promise<Order> => {
  const totals = calcTotals(input.cart, input.tipPercent, input.customTip);
  try {
    const data = await api<any>("/marketplace/orders", {
      method: "POST",
      body: JSON.stringify({
        items: input.cart.map((i) => ({ foodId: i.food.id, qty: i.qty })),
        deliveryAddress: input.deliveryAddress,
        phone: input.phone ?? "",
        tip: totals.tip, // server recomputes subtotal/fee/total from DB prices
      }),
    });
    return mapOrder(data);
  } catch (err: any) {
    // Only fall back locally when the API is unreachable / unauthenticated
    // seed items can't exist in DB. A validation error from a reachable
    // API should surface — but we can't reliably tell them apart here,
    // so rethrow if the message looks like a server validation message.
    if (/unavailable|required|not your order/i.test(err?.message ?? "")) {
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
      })),
      ...totals,
      deliveryAddress: input.deliveryAddress,
      phone: input.phone,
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
    // Keep any local-only orders visible alongside API orders.
    const local = loadLocalOrders().filter(
      (o) => !apiOrders.some((a) => a.id === o.id)
    );
    return {
      orders: [...apiOrders, ...local].sort(
        (a, b) => +new Date(b.placedAt) - +new Date(a.placedAt)
      ),
      fromApi: true,
    };
  } catch {
    return { orders: loadLocalOrders(), fromApi: false };
  }
};

export const getOrderTracking = async (id: string): Promise<Order | null> => {
  if (id.startsWith("local-")) return getLocalOrder(id) ?? null;
  try {
    const data = await api<any>(`/marketplace/orders/${id}`);
    return mapOrder(data);
  } catch {
    return getLocalOrder(id) ?? null;
  }
};

export const addTip = async (id: string, amount: number): Promise<Order> => {
  if (id.startsWith("local-")) {
    const order = getLocalOrder(id);
    if (!order) throw new Error("Order not found");
    const updated = { ...order, tip: order.tip + amount, total: order.total + amount };
    saveLocalOrder(updated);
    return updated;
  }
  const data = await api<any>(`/marketplace/orders/${id}/tip`, {
    method: "PATCH",
    body: JSON.stringify({ amount }),
  });
  return mapOrder(data);
};

/** Advance status via the real PATCH endpoint (demo "simulate" control). */
export const advanceOrderStatus = async (
  id: string,
  status: OrderStatus
): Promise<Order> => {
  const rider =
    status === "picked_up"
      ? { name: "Rahim Uddin", phone: "01XXXXXXXXX", rating: 4.9 }
      : undefined;
  const data = await api<any>(`/marketplace/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, rider }),
  });
  return mapOrder(data);
};

export const cancelOrder = async (id: string): Promise<Order> => {
  if (id.startsWith("local-")) {
    const order = getLocalOrder(id);
    if (!order) throw new Error("Order not found");
    const updated: Order = {
      ...order,
      status: "cancelled",
      statusHistory: [
        ...order.statusHistory,
        { status: "cancelled", at: new Date().toISOString() },
      ],
    };
    saveLocalOrder(updated);
    return updated;
  }
  const data = await api<any>(`/marketplace/orders/${id}/cancel`, {
    method: "POST",
  });
  return mapOrder(data);
};
