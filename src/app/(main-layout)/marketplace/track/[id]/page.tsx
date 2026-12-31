"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { toast } from "sonner";

import OrderTracker from "@/src/components/marketplace/OrderTracker";
import { formatPrice, nextStatus, statusLabel } from "@/src/lib/marketplace";
import {
  addTip,
  advanceOrderStatus,
  cancelOrder,
  getOrderTracking,
} from "@/src/services/MarketplaceService";
import type { Order } from "@/src/types/marketplace";

const EXTRA_TIPS = [20, 50, 100];

export default function TrackOrderPage({
  params,
}: {
  params: { id: string };
}) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const result = await getOrderTracking(params.id);
    setOrder(result);
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    refresh();
    // Poll for live status (backend has no socket rooms yet).
    const interval = setInterval(refresh, 15000);
    return () => clearInterval(interval);
  }, [refresh]);

  const handleAddTip = async (amount: number) => {
    if (!order) return;
    setBusy(true);
    try {
      setOrder(await addTip(order.id, amount));
      toast.success(`Added ${formatPrice(amount)} tip — rider says thanks! 🛵`);
    } catch (err: any) {
      toast.error(err?.message || "Could not add tip");
    } finally {
      setBusy(false);
    }
  };

  const handleSimulate = async () => {
    if (!order) return;
    const next = nextStatus(order.status);
    if (!next) return;
    setBusy(true);
    try {
      // Calls the real PATCH /marketplace/orders/:id/status endpoint.
      // Until a rider/seller app exists, this demo control advances status.
      setOrder(await advanceOrderStatus(order.id, next));
    } catch (err: any) {
      toast.error(err?.message || "Could not advance status");
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!order) return;
    setBusy(true);
    try {
      setOrder(await cancelOrder(order.id));
      toast.success("Order cancelled");
    } catch (err: any) {
      toast.error(err?.message || "Could not cancel order");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-6">
        <div className="h-96 animate-pulse rounded-2xl bg-default-100" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-6 pb-28 text-center lg:pb-6">
        <p className="text-5xl">🔍</p>
        <h1 className="mt-3 text-xl font-bold">Order not found</h1>
        <p className="mb-5 text-sm text-default-500">
          This order doesn&apos;t exist, or it belongs to another account.
        </p>
        <Link
          className="rounded-full bg-primary px-5 py-2 font-semibold text-white"
          href="/marketplace/orders"
        >
          Back to my orders
        </Link>
      </div>
    );
  }

  const next = nextStatus(order.status);
  const canCancel = ["placed", "confirmed", "preparing"].includes(order.status);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 pb-28 lg:pb-6">
      <Link
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-default-600 hover:text-primary"
        href="/marketplace/orders"
      >
        <FaArrowLeft /> My orders
      </Link>
      <h1 className="mb-1 text-2xl font-extrabold">Track your order</h1>
      <p className="mb-5 text-sm text-default-500">
        Order #{order.id.slice(-6).toUpperCase()}
        {order.isLocal ? " · offline order (saved on this device)" : ""}
      </p>

      <OrderTracker order={order} />

      {order.status !== "cancelled" && (
        <div className="mt-4 rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
          <h2 className="font-bold">
            {order.status === "delivered"
              ? "Thank your rider 💚"
              : "Add extra tip 🛵"}
          </h2>
          <p className="mb-3 text-sm text-default-500">
            Current tip: {formatPrice(order.tip)}. Extra tips go 100% to the
            rider.
          </p>
          <div className="flex gap-2">
            {EXTRA_TIPS.map((amount) => (
              <button
                key={amount}
                className="rounded-full border border-primary px-4 py-2 font-semibold text-primary transition hover:bg-primary hover:text-white disabled:opacity-50"
                disabled={busy}
                onClick={() => handleAddTip(amount)}
              >
                +{formatPrice(amount)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {canCancel && (
          <button
            className="rounded-full border border-danger px-4 py-2 text-sm font-medium text-danger disabled:opacity-50"
            disabled={busy}
            onClick={handleCancel}
          >
            Cancel order
          </button>
        )}
        {!order.isLocal && next && (
          <button
            className="rounded-full border border-dashed border-default-400 px-4 py-2 text-sm text-default-500 disabled:opacity-50"
            disabled={busy}
            title="Demo only: advances status through the real API until a rider app exists"
            onClick={handleSimulate}
          >
            🧪 Simulate: {statusLabel(next)}
          </button>
        )}
      </div>
    </div>
  );
}
