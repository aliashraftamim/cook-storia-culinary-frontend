"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FaChevronRight, FaReceipt } from "react-icons/fa";

import { formatPrice, statusLabel } from "@/src/lib/marketplace";
import { getMyOrders } from "@/src/services/MarketplaceService";
import type { Order, OrderStatus } from "@/src/types/marketplace";

const STATUS_COLOR: Record<OrderStatus, string> = {
  placed: "bg-default-100 text-default-700",
  confirmed: "bg-primary/10 text-primary",
  preparing: "bg-warning/10 text-warning-700 dark:text-warning",
  picked_up: "bg-secondary/10 text-secondary",
  on_the_way: "bg-secondary/10 text-secondary",
  delivered: "bg-success/10 text-success",
  cancelled: "bg-danger/10 text-danger",
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then(({ orders: result }) => setOrders(result))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 pb-28 lg:pb-6">
      <h1 className="mb-1 flex items-center gap-2 text-2xl font-extrabold">
        <FaReceipt className="text-primary" /> My orders
      </h1>
      <p className="mb-6 text-sm text-default-500">
        Track your food and rider tips 🛵
      </p>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-default-100" />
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
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                className="flex items-center gap-3 rounded-2xl border border-default-200 bg-content1 p-4 shadow-sm transition hover:shadow-md"
                href={`/marketplace/track/${order.id}`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl">
                  {order.status === "delivered" ? "🎉" : "🛵"}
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
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_COLOR[order.status]}`}
                  >
                    {statusLabel(order.status)}
                  </span>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatPrice(order.total)}</p>
                  {order.tip > 0 && (
                    <p className="text-xs text-default-500">
                      incl. {formatPrice(order.tip)} tip
                    </p>
                  )}
                </div>
                <FaChevronRight className="shrink-0 text-default-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
