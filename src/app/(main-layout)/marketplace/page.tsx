"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaReceipt, FaSearch, FaStore } from "react-icons/fa";
import { toast } from "sonner";

import CartPanel from "@/src/components/marketplace/CartPanel";
import FoodCard from "@/src/components/marketplace/FoodCard";
import { CATEGORIES, loadCart, saveCart } from "@/src/lib/marketplace";
import { getFoodItems, placeOrder } from "@/src/services/MarketplaceService";
import type { CartItem, FoodItem } from "@/src/types/marketplace";

export default function MarketplacePage() {
  const router = useRouter();
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromApi, setFromApi] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [placing, setPlacing] = useState(false);
  const cartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCart(loadCart());
  }, []);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  const fetchFoods = useCallback(async () => {
    setLoading(true);
    const { foods: result, fromApi: api } = await getFoodItems({
      search: search.trim() || undefined,
      category,
    });
    setFoods(result);
    setFromApi(api);
    setLoading(false);
  }, [search, category]);

  useEffect(() => {
    const t = setTimeout(fetchFoods, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [fetchFoods, search]);

  const addToCart = (food: FoodItem) =>
    setCart((prev) => {
      const existing = prev.find((i) => i.food.id === food.id);
      if (existing)
        return prev.map((i) =>
          i.food.id === food.id ? { ...i, qty: i.qty + 1 } : i
        );
      return [...prev, { food, qty: 1 }];
    });

  const decrement = (food: FoodItem) =>
    setCart((prev) =>
      prev
        .map((i) => (i.food.id === food.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );

  const cartCount = useMemo(() => cart.reduce((n, i) => n + i.qty, 0), [cart]);
  const qtyOf = (id: string) => cart.find((i) => i.food.id === id)?.qty ?? 0;

  const handlePlaceOrder = async (input: {
    tipPercent: number;
    customTip: number | null;
    deliveryAddress: string;
    phone: string;
  }) => {
    setPlacing(true);
    try {
      const order = await placeOrder({ cart, ...input });
      setCart([]);
      toast.success(
        order.isLocal
          ? "Order placed (offline mode — saved on this device)"
          : "Order placed! 🎉"
      );
      router.push(`/marketplace/track/${order.id}`);
    } catch (err: any) {
      toast.error(err?.message || "Could not place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 pb-28 lg:pb-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <FaStore className="text-primary" /> Marketplace
          </h1>
          <p className="text-sm text-default-500">
            Home-kitchen food, delivered to your door 🛵
          </p>
        </div>
        <Link
          className="flex items-center gap-2 rounded-full border border-default-300 px-4 py-2 text-sm font-medium hover:border-primary"
          href="/marketplace/orders"
        >
          <FaReceipt /> My orders
        </Link>
      </div>

      {!fromApi && (
        <p className="mb-4 rounded-xl bg-warning/10 px-4 py-2 text-sm text-warning-700 dark:text-warning">
          Marketplace server unreachable — showing the offline menu. Orders will
          be saved on this device.
        </p>
      )}

      <div className="relative mb-4">
        <FaSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-default-400" />
        <input
          className="w-full rounded-full border border-default-300 bg-transparent py-2.5 pl-10 pr-4 outline-none focus:border-primary"
          placeholder="Search biryani, burger, kitchen…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === cat
                ? "bg-primary text-white"
                : "bg-default-100 hover:bg-default-200"
            }`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl bg-default-100"
                />
              ))}
            </div>
          ) : foods.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-default-300 p-10 text-center text-default-500">
              <p className="text-4xl">🔍</p>
              <p className="mt-2 font-medium">No food found</p>
              <p className="text-sm">Try a different search or category.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {foods.map((food) => (
                <FoodCard
                  key={food.id}
                  food={food}
                  qtyInCart={qtyOf(food.id)}
                  onAdd={addToCart}
                  onDecrement={decrement}
                />
              ))}
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start" ref={cartRef}>
          <CartPanel
            cart={cart}
            placing={placing}
            onAdd={addToCart}
            onDecrement={decrement}
            onPlaceOrder={handlePlaceOrder}
          />
        </aside>
      </div>

      {cartCount > 0 && (
        <button
          className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full bg-primary px-6 py-3 font-semibold text-white shadow-lg lg:hidden"
          onClick={() =>
            cartRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        >
          View cart ({cartCount}) 🛒
        </button>
      )}
    </div>
  );
}
