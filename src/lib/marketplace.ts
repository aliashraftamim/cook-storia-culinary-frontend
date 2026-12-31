import type {
  CartItem,
  FoodItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/src/types/marketplace";

export const CATEGORIES = [
  "All",
  "Biryani",
  "Fast Food",
  "Healthy",
  "Snacks",
  "Dessert",
  "Drinks",
];

export const CATEGORY_EMOJI: Record<string, string> = {
  All: "🍽️",
  Biryani: "🍛",
  "Fast Food": "🍔",
  Healthy: "🥗",
  Snacks: "🧆",
  Dessert: "🍮",
  Drinks: "🧋",
};

export const DELIVERY_FEE = 60; // ৳ flat; free above ৳1000 (mirrors backend)
export const FREE_DELIVERY_ABOVE = 1000;
export const MIN_ORDER = 100;
/** Per-item quantity cap (mirrors backend placeOrder qty max). */
export const MAX_QTY = 50;

/**
 * Offline fallback catalogue — used ONLY when the marketplace API is
 * unreachable. The backend seeds the same dishes into MongoDB, so normally
 * these come from GET /marketplace/foods.
 */
export const SEED_FOODS: FoodItem[] = [
  { id: "seed-1", name: "Chicken Biryani", description: "Fragrant basmati layered with spiced chicken, served with raita.", price: 280, category: "Biryani", kitchenName: "Dhaka Home Kitchen", image: "🍗", rating: 4.8, ratingCount: 412, prepTimeMins: 25, tags: ["spicy", "bestseller"], stock: 24, discountPercent: 10 },
  { id: "seed-2", name: "Beef Tehari", description: "Old Dhaka style tehari with tender beef and mustard oil.", price: 320, category: "Biryani", kitchenName: "Puran Dhaka Eats", image: "🍛", rating: 4.7, ratingCount: 268, prepTimeMins: 30, tags: ["spicy"], stock: 18 },
  { id: "seed-3", name: "Mutton Kacchi", description: "Slow-cooked mutton kacchi biryani with potato and borhani.", price: 450, category: "Biryani", kitchenName: "Puran Dhaka Eats", image: "🍖", rating: 4.9, ratingCount: 521, prepTimeMins: 35, tags: ["bestseller", "premium"], stock: 4 },
  { id: "seed-4", name: "Beef Burger", description: "Smashed beef patty, cheddar, house sauce, brioche bun.", price: 350, category: "Fast Food", kitchenName: "Burger Barn", image: "🍔", rating: 4.6, ratingCount: 189, prepTimeMins: 15, tags: ["bestseller"], stock: null },
  { id: "seed-5", name: "Chicken Shawarma", description: "Garlic sauce, pickles and grilled chicken wrapped in pita.", price: 220, category: "Fast Food", kitchenName: "Burger Barn", image: "🌯", rating: 4.5, ratingCount: 97, prepTimeMins: 12, tags: [], stock: 30 },
  { id: "seed-6", name: 'Margherita Pizza (8")', description: "Wood-fired crust, tomato, mozzarella and basil.", price: 499, category: "Fast Food", kitchenName: "Oven Story", image: "🍕", rating: 4.7, ratingCount: 143, prepTimeMins: 20, tags: ["vegetarian"], stock: 12, discountPercent: 15 },
  { id: "seed-7", name: "Grilled Chicken Salad", description: "Char-grilled chicken, greens, egg and yogurt dressing.", price: 300, category: "Healthy", kitchenName: "Green Bowl", image: "🥗", rating: 4.6, ratingCount: 76, prepTimeMins: 15, tags: ["healthy", "high-protein"], stock: 20 },
  { id: "seed-8", name: "Quinoa Buddha Bowl", description: "Quinoa, roasted vegetables, chickpeas and tahini.", price: 380, category: "Healthy", kitchenName: "Green Bowl", image: "🥙", rating: 4.5, ratingCount: 54, prepTimeMins: 18, tags: ["healthy", "vegetarian"], stock: 0 },
  { id: "seed-9", name: "Fish Curry & Rice", description: "Home-style rui fish curry with steamed rice and dal.", price: 260, category: "Healthy", kitchenName: "Dhaka Home Kitchen", image: "🐟", rating: 4.7, ratingCount: 231, prepTimeMins: 25, tags: ["home-style"], stock: 15 },
  { id: "seed-10", name: "Fuchka (10 pc)", description: "Crisp shells, spiced potato, tamarind water and egg.", price: 120, category: "Snacks", kitchenName: "Street Bites", image: "🧆", rating: 4.8, ratingCount: 356, prepTimeMins: 10, tags: ["spicy", "bestseller", "vegetarian"], stock: 40 },
  { id: "seed-11", name: "Mishti Doi", description: "Traditional sweet curd in a clay pot.", price: 150, category: "Dessert", kitchenName: "Sweet House", image: "🍮", rating: 4.9, ratingCount: 298, prepTimeMins: 5, tags: ["vegetarian"], stock: 3 },
  { id: "seed-12", name: "Borhani", description: "Spiced yogurt drink — the biryani partner.", price: 80, category: "Drinks", kitchenName: "Puran Dhaka Eats", image: "🥛", rating: 4.6, ratingCount: 167, prepTimeMins: 5, tags: ["vegetarian"], stock: null },
  { id: "seed-13", name: "Cold Coffee", description: "Blended iced coffee with a scoop of vanilla.", price: 180, category: "Drinks", kitchenName: "Oven Story", image: "🧋", rating: 4.5, ratingCount: 88, prepTimeMins: 8, tags: ["vegetarian"], stock: 22 },
];

export const formatPrice = (amount: number) =>
  `৳${Math.round(amount).toLocaleString("en-IN")}`;

export const isFoodAvailable = (food: FoodItem) =>
  food.isAvailable !== false && food.stock !== 0;

export interface Totals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tip: number;
  total: number;
}

/** tipPercent applies to subtotal; customTip (৳) overrides when provided. */
export const calcTotals = (
  cart: CartItem[],
  tipPercent: number,
  customTip?: number | null,
  discount = 0
): Totals => {
  const subtotal = cart.reduce((sum, i) => sum + i.food.price * i.qty, 0);
  const safeDiscount = Math.min(Math.max(0, Math.round(discount)), subtotal);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const tip =
    customTip != null && !Number.isNaN(customTip)
      ? Math.max(0, Math.round(customTip))
      : Math.round((subtotal * tipPercent) / 100);
  return {
    subtotal,
    discount: safeDiscount,
    deliveryFee,
    tip,
    total: subtotal - safeDiscount + deliveryFee + tip,
  };
};

export const STATUS_STEPS: { status: OrderStatus; label: string; icon: string }[] = [
  { status: "placed", label: "Order placed", icon: "🧾" },
  { status: "confirmed", label: "Confirmed by kitchen", icon: "✅" },
  { status: "preparing", label: "Preparing your food", icon: "👨‍🍳" },
  { status: "ready_for_pickup", label: "Ready for pickup", icon: "🛍️" },
  { status: "picked_up", label: "Rider picked up", icon: "🛵" },
  { status: "on_the_way", label: "On the way", icon: "📍" },
  { status: "delivered", label: "Delivered", icon: "🎉" },
];

export const statusLabel = (status: OrderStatus) =>
  status === "cancelled"
    ? "Cancelled"
    : status === "rejected"
      ? "Rejected by kitchen"
      : STATUS_STEPS.find((s) => s.status === status)?.label ?? status;

export const STATUS_COLORS: Record<OrderStatus, string> = {
  placed: "bg-default-100 text-default-700",
  confirmed: "bg-primary/10 text-primary",
  preparing: "bg-warning/10 text-warning-700 dark:text-warning",
  ready_for_pickup: "bg-warning/10 text-warning-700 dark:text-warning",
  picked_up: "bg-secondary/10 text-secondary",
  on_the_way: "bg-secondary/10 text-secondary",
  delivered: "bg-success/10 text-success",
  cancelled: "bg-danger/10 text-danger",
  rejected: "bg-danger/10 text-danger",
};

export const paymentLabel = (method?: PaymentMethod) =>
  method === "card" ? "💳 Card" : "💵 Cash on delivery";

export const paymentStatusLabel = (status?: PaymentStatus) =>
  status === "paid" ? "Paid" : status === "refunded" ? "Refunded" : "Unpaid";

export const nextStatus = (status: OrderStatus): OrderStatus | null => {
  const idx = STATUS_STEPS.findIndex((s) => s.status === status);
  if (idx < 0 || idx >= STATUS_STEPS.length - 1) return null;
  return STATUS_STEPS[idx + 1].status;
};

export const isTerminal = (status: OrderStatus) =>
  status === "delivered" || status === "cancelled" || status === "rejected";

/**
 * LOCAL-ONLY orders (API unreachable): derive status from elapsed time so
 * tracking still visibly progresses. Demo speed — full delivery in ~8 min
 * (real orders get their status from the backend statusHistory).
 * A manually-advanced local order (seller/demo controls) keeps its status:
 * we only move forward, never backwards.
 */
const LOCAL_TIMELINE: { afterMins: number; status: OrderStatus }[] = [
  { afterMins: 0, status: "placed" },
  { afterMins: 0.5, status: "confirmed" },
  { afterMins: 1.5, status: "preparing" },
  { afterMins: 3, status: "ready_for_pickup" },
  { afterMins: 4, status: "picked_up" },
  { afterMins: 5, status: "on_the_way" },
  { afterMins: 8, status: "delivered" },
];

export const deriveLocalStatus = (order: Order, now = Date.now()): Order => {
  if (!order.isLocal || order.status === "cancelled" || order.status === "rejected")
    return order;
  const elapsedMins = (now - new Date(order.placedAt).getTime()) / 60000;
  let derived: OrderStatus = "placed";
  for (const step of LOCAL_TIMELINE) {
    if (elapsedMins >= step.afterMins) derived = step.status;
  }
  const idxOf = (s: OrderStatus) => STATUS_STEPS.findIndex((x) => x.status === s);
  const status = idxOf(derived) > idxOf(order.status) ? derived : order.status;
  if (status === order.status && order.rider) return order;
  const history = [...order.statusHistory];
  for (const step of LOCAL_TIMELINE) {
    if (
      idxOf(step.status) <= idxOf(status) &&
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
  history.sort((a, b) => +new Date(a.at) - +new Date(b.at));
  return {
    ...order,
    status,
    statusHistory: history,
    paymentStatus:
      status === "delivered" && order.paymentMethod === "cash_on_delivery"
        ? "paid"
        : order.paymentStatus,
    rider:
      order.rider ??
      (["picked_up", "on_the_way", "delivered"].includes(status)
        ? { name: "Rahim Uddin", phone: "01XXXXXXXXX", rating: 4.9 }
        : undefined),
  };
};

/* ---------- localStorage (cart, local orders/foods, checkout prefs) ---------- */

const CART_KEY = "cookstoria-marketplace-cart";
const ORDERS_KEY = "cookstoria-marketplace-orders";
const FOODS_KEY = "cookstoria-marketplace-local-foods";
const AVAILABILITY_KEY = "cookstoria-marketplace-availability";
const CHECKOUT_KEY = "cookstoria-marketplace-checkout";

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

export const CART_CHANGED_EVENT = "cookstoria-cart-changed";
const clampCart = (cart: CartItem[]): CartItem[] =>
  cart
    .map((i) => ({
      ...i,
      qty: Math.min(
        MAX_QTY,
        i.food.stock != null ? i.food.stock : MAX_QTY,
        Math.max(0, Math.floor(i.qty) || 0)
      ),
    }))
    .filter((i) => i.qty > 0);
export const loadCart = (): CartItem[] => clampCart(read<CartItem[]>(CART_KEY, []));
export const saveCart = (cart: CartItem[]) => {
  write(CART_KEY, clampCart(cart));
  if (typeof window !== "undefined")
    window.dispatchEvent(new CustomEvent(CART_CHANGED_EVENT));
};
export const cartCountOf = (cart: CartItem[]) =>
  cart.reduce((n, i) => n + i.qty, 0);

export const loadLocalOrders = (): Order[] =>
  read<Order[]>(ORDERS_KEY, []).map((o) =>
    deriveLocalStatus({
      ...o,
      discount: o.discount ?? 0,
      paymentMethod: o.paymentMethod ?? "cash_on_delivery",
      paymentStatus: o.paymentStatus ?? "unpaid",
    })
  );

export const saveLocalOrder = (order: Order) => {
  const orders = read<Order[]>(ORDERS_KEY, []);
  const idx = orders.findIndex((o) => o.id === order.id);
  if (idx >= 0) orders[idx] = order;
  else orders.unshift(order);
  write(ORDERS_KEY, orders);
};

export const getLocalOrder = (id: string): Order | undefined =>
  loadLocalOrders().find((o) => o.id === id);

/** Foods added from the seller dashboard while the API is unreachable. */
export const loadLocalFoods = (): FoodItem[] => read<FoodItem[]>(FOODS_KEY, []);
export const saveLocalFood = (food: FoodItem) => {
  const foods = loadLocalFoods();
  const idx = foods.findIndex((f) => f.id === food.id);
  if (idx >= 0) foods[idx] = food;
  else foods.unshift(food);
  write(FOODS_KEY, foods);
};

/** Availability overrides applied to seed/API foods in offline mode. */
export const loadAvailability = (): Record<string, boolean> =>
  read<Record<string, boolean>>(AVAILABILITY_KEY, {});
export const saveAvailability = (id: string, isAvailable: boolean) =>
  write(AVAILABILITY_KEY, { ...loadAvailability(), [id]: isAvailable });

export interface CheckoutPrefs {
  address: string;
  phone: string;
}
export const loadCheckoutPrefs = (): CheckoutPrefs =>
  read<CheckoutPrefs>(CHECKOUT_KEY, { address: "", phone: "" });
export const saveCheckoutPrefs = (prefs: CheckoutPrefs) =>
  write(CHECKOUT_KEY, prefs);
