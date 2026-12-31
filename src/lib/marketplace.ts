import type { CartItem, FoodItem, Order, OrderStatus } from "@/src/types/marketplace";

export const CATEGORIES = [
  "All",
  "Biryani",
  "Fast Food",
  "Healthy",
  "Snacks",
  "Dessert",
  "Drinks",
];

export const DELIVERY_FEE = 60; // ৳ flat; free above ৳1000 (mirrors backend)
export const FREE_DELIVERY_ABOVE = 1000;

/**
 * Offline fallback catalogue — used ONLY when the marketplace API is
 * unreachable. The backend seeds the same dishes into MongoDB
 * (see cookstoria-backend Marketplace module), so normally these come
 * from GET /marketplace/foods.
 */
export const SEED_FOODS: FoodItem[] = [
  { id: "seed-1", name: "Chicken Biryani", description: "Fragrant basmati layered with spiced chicken, served with raita.", price: 280, category: "Biryani", kitchenName: "Dhaka Home Kitchen", image: "🍗", rating: 4.8, prepTimeMins: 25, tags: ["spicy", "bestseller"] },
  { id: "seed-2", name: "Beef Tehari", description: "Old Dhaka style tehari with tender beef and mustard oil.", price: 320, category: "Biryani", kitchenName: "Puran Dhaka Eats", image: "🍛", rating: 4.7, prepTimeMins: 30, tags: ["spicy"] },
  { id: "seed-3", name: "Mutton Kacchi", description: "Slow-cooked mutton kacchi biryani with potato and borhani.", price: 450, category: "Biryani", kitchenName: "Puran Dhaka Eats", image: "🍖", rating: 4.9, prepTimeMins: 35, tags: ["bestseller", "premium"] },
  { id: "seed-4", name: "Beef Burger", description: "Smashed beef patty, cheddar, house sauce, brioche bun.", price: 350, category: "Fast Food", kitchenName: "Burger Barn", image: "🍔", rating: 4.6, prepTimeMins: 15, tags: ["bestseller"] },
  { id: "seed-5", name: "Chicken Shawarma", description: "Garlic sauce, pickles and grilled chicken wrapped in pita.", price: 220, category: "Fast Food", kitchenName: "Burger Barn", image: "🌯", rating: 4.5, prepTimeMins: 12, tags: [] },
  { id: "seed-6", name: 'Margherita Pizza (8")', description: "Wood-fired crust, tomato, mozzarella and basil.", price: 499, category: "Fast Food", kitchenName: "Oven Story", image: "🍕", rating: 4.7, prepTimeMins: 20, tags: ["vegetarian"] },
  { id: "seed-7", name: "Grilled Chicken Salad", description: "Char-grilled chicken, greens, egg and yogurt dressing.", price: 300, category: "Healthy", kitchenName: "Green Bowl", image: "🥗", rating: 4.6, prepTimeMins: 15, tags: ["healthy", "high-protein"] },
  { id: "seed-8", name: "Quinoa Buddha Bowl", description: "Quinoa, roasted vegetables, chickpeas and tahini.", price: 380, category: "Healthy", kitchenName: "Green Bowl", image: "🥙", rating: 4.5, prepTimeMins: 18, tags: ["healthy", "vegetarian"] },
  { id: "seed-9", name: "Fish Curry & Rice", description: "Home-style rui fish curry with steamed rice and dal.", price: 260, category: "Healthy", kitchenName: "Dhaka Home Kitchen", image: "🐟", rating: 4.7, prepTimeMins: 25, tags: ["home-style"] },
  { id: "seed-10", name: "Fuchka (10 pc)", description: "Crisp shells, spiced potato, tamarind water and egg.", price: 120, category: "Snacks", kitchenName: "Street Bites", image: "🧆", rating: 4.8, prepTimeMins: 10, tags: ["spicy", "bestseller"] },
  { id: "seed-11", name: "Mishti Doi", description: "Traditional sweet curd in a clay pot.", price: 150, category: "Dessert", kitchenName: "Sweet House", image: "🍮", rating: 4.9, prepTimeMins: 5, tags: ["vegetarian"] },
  { id: "seed-12", name: "Borhani", description: "Spiced yogurt drink — the biryani partner.", price: 80, category: "Drinks", kitchenName: "Puran Dhaka Eats", image: "🥛", rating: 4.6, prepTimeMins: 5, tags: [] },
  { id: "seed-13", name: "Cold Coffee", description: "Blended iced coffee with a scoop of vanilla.", price: 180, category: "Drinks", kitchenName: "Oven Story", image: "🧋", rating: 4.5, prepTimeMins: 8, tags: [] },
];

export const formatPrice = (amount: number) =>
  `৳${Math.round(amount).toLocaleString("en-IN")}`;

export interface Totals {
  subtotal: number;
  deliveryFee: number;
  tip: number;
  total: number;
}

/** tipPercent applies to subtotal; customTip (৳) overrides when provided. */
export const calcTotals = (
  cart: CartItem[],
  tipPercent: number,
  customTip?: number | null
): Totals => {
  const subtotal = cart.reduce((sum, i) => sum + i.food.price * i.qty, 0);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const tip =
    customTip != null && !Number.isNaN(customTip)
      ? Math.max(0, Math.round(customTip))
      : Math.round((subtotal * tipPercent) / 100);
  return { subtotal, deliveryFee, tip, total: subtotal + deliveryFee + tip };
};

export const STATUS_STEPS: { status: OrderStatus; label: string; icon: string }[] = [
  { status: "placed", label: "Order placed", icon: "🧾" },
  { status: "confirmed", label: "Confirmed by kitchen", icon: "✅" },
  { status: "preparing", label: "Preparing your food", icon: "👨‍🍳" },
  { status: "picked_up", label: "Rider picked up", icon: "🛵" },
  { status: "on_the_way", label: "On the way", icon: "📍" },
  { status: "delivered", label: "Delivered", icon: "🎉" },
];

export const statusLabel = (status: OrderStatus) =>
  status === "cancelled"
    ? "Cancelled"
    : STATUS_STEPS.find((s) => s.status === status)?.label ?? status;

export const nextStatus = (status: OrderStatus): OrderStatus | null => {
  const idx = STATUS_STEPS.findIndex((s) => s.status === status);
  if (idx < 0 || idx >= STATUS_STEPS.length - 1) return null;
  return STATUS_STEPS[idx + 1].status;
};

/**
 * LOCAL-ONLY orders (API unreachable): derive status from elapsed time so
 * tracking still visibly progresses. Demo speed — full delivery in ~7 min
 * (real orders get their status from the backend statusHistory).
 */
const LOCAL_TIMELINE: { afterMins: number; status: OrderStatus }[] = [
  { afterMins: 0, status: "placed" },
  { afterMins: 0.5, status: "confirmed" },
  { afterMins: 1.5, status: "preparing" },
  { afterMins: 3.5, status: "picked_up" },
  { afterMins: 4.5, status: "on_the_way" },
  { afterMins: 7, status: "delivered" },
];

export const deriveLocalStatus = (order: Order, now = Date.now()): Order => {
  if (!order.isLocal || order.status === "cancelled") return order;
  const elapsedMins = (now - new Date(order.placedAt).getTime()) / 60000;
  let status: OrderStatus = "placed";
  for (const step of LOCAL_TIMELINE) {
    if (elapsedMins >= step.afterMins) status = step.status;
  }
  if (status === order.status) return order;
  const history = [...order.statusHistory];
  for (const step of LOCAL_TIMELINE) {
    if (
      elapsedMins >= step.afterMins &&
      !history.some((h) => h.status === step.status)
    ) {
      history.push({
        status: step.status,
        at: new Date(
          new Date(order.placedAt).getTime() + step.afterMins * 60000
        ).toISOString(),
      });
    }
  }
  return {
    ...order,
    status,
    statusHistory: history,
    rider:
      order.rider ??
      (["picked_up", "on_the_way", "delivered"].includes(status)
        ? { name: "Rahim Uddin", phone: "01XXXXXXXXX", rating: 4.9 }
        : undefined),
  };
};

/* ---------- localStorage (cart + local fallback orders) ---------- */

const CART_KEY = "cookstoria-marketplace-cart";
const ORDERS_KEY = "cookstoria-marketplace-orders";

const read = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full/blocked — ignore */
  }
};

export const loadCart = (): CartItem[] => read<CartItem[]>(CART_KEY, []);
export const saveCart = (cart: CartItem[]) => write(CART_KEY, cart);

export const loadLocalOrders = (): Order[] =>
  read<Order[]>(ORDERS_KEY, []).map((o) => deriveLocalStatus(o));

export const saveLocalOrder = (order: Order) => {
  const orders = read<Order[]>(ORDERS_KEY, []);
  const idx = orders.findIndex((o) => o.id === order.id);
  if (idx >= 0) orders[idx] = order;
  else orders.unshift(order);
  write(ORDERS_KEY, orders);
};

export const getLocalOrder = (id: string): Order | undefined =>
  loadLocalOrders().find((o) => o.id === id);
