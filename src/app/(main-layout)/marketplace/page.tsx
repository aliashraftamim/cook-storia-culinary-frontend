"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FaReceipt, FaSearch, FaShoppingCart, FaStore } from "react-icons/fa";

import CartBadge from "@/src/components/marketplace/CartBadge";
import FoodCard from "@/src/components/marketplace/FoodCard";
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  MAX_QTY,
  calcTotals,
  formatPrice,
  loadCart,
  saveCart,
} from "@/src/lib/marketplace";
import { getFoodItems } from "@/src/services/MarketplaceService";
import type { CartItem, FoodItem } from "@/src/types/marketplace";

type SortKey = "popular" | "price_asc" | "price_desc" | "fastest";
type FilterKey = "bestseller" | "veg" | "spicy";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "bestseller", label: "⭐ Bestseller" },
  { key: "veg", label: "🥬 Veg" },
  { key: "spicy", label: "🌶️ Spicy" },
];

const matchesFilter = (food: FoodItem, filter: FilterKey) => {
  const tags = food.tags.map((t) => t.toLowerCase());
  if (filter === "bestseller") return tags.includes("bestseller") || food.rating >= 4.8;
  if (filter === "veg") return tags.includes("vegetarian") || tags.includes("veg");
  return tags.includes("spicy");
};

export default function MarketplacePage() {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromApi, setFromApi] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortKey>("popular");
  const [activeFilters, setActiveFilters] = useState<FilterKey[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => {
    setCart(loadCart());
    setCartLoaded(true);
  }, []);

  useEffect(() => {
    if (cartLoaded) saveCart(cart);
  }, [cart, cartLoaded]);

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

  const visibleFoods = useMemo(() => {
    const filtered = foods.filter((f) =>
      activeFilters.every((filter) => matchesFilter(f, filter))
    );
    const sorted = [...filtered];
    if (sort === "popular") sorted.sort((a, b) => b.rating - a.rating);
    if (sort === "price_asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price_desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "fastest") sorted.sort((a, b) => a.prepTimeMins - b.prepTimeMins);
    return sorted;
  }, [foods, sort, activeFilters]);

  const addToCart = (food: FoodItem) =>
    setCart((prev) => {
      const existing = prev.find((i) => i.food.id === food.id);
      if (existing) {
        if (existing.qty >= MAX_QTY) return prev;
        if (food.stock != null && existing.qty >= food.stock) return prev;
        return prev.map((i) =>
          i.food.id === food.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { food, qty: 1 }];
    });

  const decrement = (food: FoodItem) =>
    setCart((prev) =>
      prev
        .map((i) => (i.food.id === food.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );

  const cartCount = useMemo(() => cart.reduce((n, i) => n + i.qty, 0), [cart]);
  const cartSubtotal = useMemo(
    () => calcTotals(cart, 0, 0).subtotal,
    [cart]
  );
  const qtyOf = (id: string) => cart.find((i) => i.food.id === id)?.qty ?? 0;

  const toggleFilter = (filter: FilterKey) =>
    setActiveFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 pb-12 lg:pb-20 xl:pb-6">
      {/* Hero */}
      <div className="relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-rose-500 to-fuchsia-600 p-5 text-white shadow-md sm:p-7">
        <span aria-hidden className="pointer-events-none absolute -right-3 -top-6 text-[7rem] opacity-25">
          🍛
        </span>
        <span aria-hidden className="pointer-events-none absolute bottom-2 right-24 hidden text-5xl opacity-25 sm:block">
          🛵
        </span>
        <div className="relative">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold sm:text-3xl">
            <FaStore /> Marketplace
          </h1>
          <p className="mt-1 max-w-md text-sm text-white/90 sm:text-base">
            Home-kitchen food, delivered hot to your door. Free delivery on
            orders over {formatPrice(1000)} 🎉
          </p>
          <div className="relative mt-4 max-w-xl">
            <FaSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-default-400" />
            <input
              className="w-full rounded-full border-0 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 shadow outline-none ring-primary/40 focus:ring-4 dark:bg-content1 dark:text-foreground"
              placeholder="Search biryani, burger, kitchen…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Header links */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link
          className="flex items-center gap-2 rounded-full border border-default-300 bg-content1 px-4 py-2 text-sm font-medium hover:border-primary"
          href="/marketplace/orders"
        >
          <FaReceipt /> My Orders
        </Link>
        <Link
          className="flex items-center gap-2 rounded-full border border-default-300 bg-content1 px-4 py-2 text-sm font-medium hover:border-primary"
          href="/marketplace/seller"
        >
          <FaStore /> Seller Dashboard
        </Link>
        <CartBadge className="ml-auto" />
      </div>

      {!fromApi && (
        <p className="mb-4 rounded-2xl bg-warning/10 px-4 py-2 text-sm text-warning-700 dark:text-warning">
          Marketplace server unreachable — showing the offline menu. Orders will
          be saved on this device.
        </p>
      )}

      {/* Categories */}
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 xl:mx-0 xl:flex-wrap xl:overflow-visible xl:px-0 pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium shadow-sm transition active:scale-95 ${
              category === cat
                ? "bg-primary text-white"
                : "bg-content1 text-default-700 hover:bg-default-100"
            }`}
            onClick={() => setCategory(cat)}
          >
            {CATEGORY_EMOJI[cat] ?? "🍽️"} {cat}
          </button>
        ))}
      </div>

      {/* Sort + filters */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            aria-pressed={activeFilters.includes(key)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition active:scale-95 ${
              activeFilters.includes(key)
                ? "border-primary bg-primary text-white"
                : "border-default-300 bg-content1 hover:border-primary"
            }`}
            onClick={() => toggleFilter(key)}
          >
            {label}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm text-default-600">
          Sort
          <select
            aria-label="Sort food"
            className="rounded-full border border-default-300 bg-content1 px-3 py-1.5 text-sm font-medium text-foreground outline-none focus:border-primary"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          >
            <option value="popular">⭐ Popular</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
            <option value="fastest">⚡ Fastest</option>
          </select>
        </label>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          {loading ? (
            <div className="grid gap-4 min-[560px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 min-[1440px]:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-default-100" />
              ))}
            </div>
          ) : visibleFoods.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-default-300 p-10 text-center text-default-500">
              <p className="text-4xl">🔍</p>
              <p className="mt-2 font-medium">No food found</p>
              <p className="text-sm">Try a different search, category or filter.</p>
            </div>
          ) : (
            <div className="grid gap-4 min-[560px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 min-[1440px]:grid-cols-3">
              {visibleFoods.map((food) => (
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

        {/* Desktop summary only — checkout lives on /marketplace/cart */}
        <aside className="hidden xl:block xl:sticky xl:top-24 lg:self-start">
          <div className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
              <FaShoppingCart className="text-primary" /> Your cart
            </h2>
            {cart.length === 0 ? (
              <p className="text-sm text-default-500">
                Your cart is empty. Add some food to get started 🍽️
              </p>
            ) : (
              <>
                <ul className="mb-3 space-y-2 text-sm">
                  {cart.map(({ food, qty }) => (
                    <li key={food.id} className="flex justify-between gap-2">
                      <span className="min-w-0 truncate text-default-600">
                        {food.image.startsWith("http") ? "🍽️" : food.image}{" "}
                        {food.name} × {qty}
                      </span>
                      <span className="shrink-0 font-medium">
                        {formatPrice(food.price * qty)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-between border-t border-default-200 pt-3 font-bold">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotal)}</span>
                </div>
                <Link
                  className="mt-4 block rounded-full bg-primary py-3 text-center font-semibold text-white transition hover:opacity-90"
                  href="/marketplace/cart"
                >
                  View cart &amp; checkout →
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>

      {cartCount > 0 && (
        <Link
          className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 py-3 font-semibold text-white shadow-lg transition active:scale-95 lg:bottom-6 lg:left-[calc(50%+152px)] xl:hidden"
          href="/marketplace/cart"
        >
          <FaShoppingCart /> View cart ({cartCount}) · {formatPrice(cartSubtotal)}
        </Link>
      )}
    </div>
  );
}
