"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaReceipt, FaRedo, FaStore } from "react-icons/fa";
import { toast } from "sonner";

import CartBadge from "@/src/components/marketplace/CartBadge";
import { PaymentBadge, StatusChip } from "@/src/components/marketplace/StatusChip";
import {
  MAX_QTY,
  formatPrice,
  isFoodAvailable,
  loadCart,
  saveCart,
} from "@/src/lib/marketplace";
import { getFoodItems, getMyOrders } from "@/src/services/MarketplaceService";
import type { CartItem, FoodItem, Order } from "@/src/types/marketplace";

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState<string | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    getMyOrders()
      .then(({ orders: result }) => setOrders(result))
      .catch((err: any) => {
        // Auth errors are surfaced, not masked as "no orders / offline".
        const message =
          err?.status === 401 || err?.status === 403
            ? "Please log in again to see your orders."
            : err?.message || "Could not load your orders.";
        setLoadError(message);
        toast.error(message);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleReorder = async (order: Order) => {
    setReordering(order.id);
    try {
      const { foods } = await getFoodItems();
      const cart: CartItem[] = loadCart();
      let added = 0;
      let skipped = 0;
      for (const item of order.items) {
        // Never invent a fake food for a deleted/unlisted item: skip
        // anything not in the current catalogue, with a toast below.
        const food: FoodItem | undefined = foods.find(
          (f) => f.id === item.foodId
        );
        if (!food || !isFoodAvailable(food)) {
          skipped += 1;
          continue;
        }
        const existing = cart.find((i) => i.food.id === food.id);
        const wanted = (existing?.qty ?? 0) + item.qty;
        const qty = Math.min(
          wanted,
          MAX_QTY,
          food.stock != null ? food.stock : MAX_QTY
        );
        if (qty <= 0) {
          skipped += 1;
          continue;
        }
        if (existing) existing.qty = qty;
        else cart.push({ food, qty });
        added += 1;
      }
      if (added === 0) {
        toast.error("Those items are unavailable right now.");
        return;
      }
      saveCart(cart);
      toast.success(
        skipped > 0
          ? `Added to cart (${skipped} unavailable item${skipped > 1 ? "s" : ""} skipped)`
          : "Added to cart 🛒"
      );
      router.push("/marketplace/cart");
    } finally {
      setReordering(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl min-[1280px]:max-w-6xl px-4 sm:px-6 py-6 pb-6">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-extrabold">
            <FaReceipt className="text-primary" /> My orders
          </h1>
          <p className="text-sm text-default-500">
            Track your food, pay pending orders and reorder favourites 🛵
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            className="hidden items-center gap-2 rounded-full border border-default-300 bg-content1 px-4 py-2 text-sm font-medium hover:border-primary sm:flex"
            href="/marketplace/seller"
          >
            <FaStore /> Seller
          </Link>
          <CartBadge />
        </div>
      </div>

      {loadError && !loading && (
        <p className="mb-4 rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger">
          {loadError}
        </p>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-default-100" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-default-300 p-10 text-center text-default-500">
          <p className="text-4xl">🧾</p>
          <p className="mt-2 font-medium">No orders yet</p>
          <p className="mb-4 text-sm">Hungry? The marketplace is waiting.</p>
          <Link
            className="rounded-full bg-primary px-5 py-2 font-semibold text-white"
            href="/marketplace"
          >
            Browse food
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3 min-[1280px]:grid-cols-2">
          {orders.map((order) => (
            <li
              key={order.id}
              className="rounded-2xl border border-default-200 bg-content1 p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl">
                  {order.status === "delivered"
                    ? "🎉"
                    : order.status === "cancelled" || order.status === "rejected"
                      ? "🚫"
                      : "🛵"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {order.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
                  </p>
                  <p className="text-xs text-default-500">
                    {new Date(order.placedAt).toLocaleString([], {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                    {order.isLocal ? " · offline order" : ""}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <StatusChip status={order.status} />
                    <PaymentBadge order={order} />
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold">{formatPrice(order.total)}</p>
                  {order.tip > 0 && (
                    <p className="text-xs text-default-500">
                      incl. {formatPrice(order.tip)} tip
                    </p>
                  )}
                  {order.discount > 0 && (
                    <p className="text-xs text-success">
                      saved {formatPrice(order.discount)}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-default-200 pt-3">
                <Link
                  className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white"
                  href={`/marketplace/track/${order.id}`}
                >
                  Track
                </Link>
                <button
                  className="flex items-center gap-1.5 rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary disabled:opacity-50"
                  disabled={reordering === order.id}
                  onClick={() => handleReorder(order)}
                >
                  <FaRedo className="h-3 w-3" />
                  {reordering === order.id ? "Adding…" : "Order again"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
