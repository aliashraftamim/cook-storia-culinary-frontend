"use client";

import { FaCheck, FaPhone, FaStar } from "react-icons/fa";

import { STATUS_STEPS, formatPrice } from "@/src/lib/marketplace";
import type { Order } from "@/src/types/marketplace";

const timeOf = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "";

export default function OrderTracker({ order }: { order: Order }) {
  const currentIdx = STATUS_STEPS.findIndex((s) => s.status === order.status);
  const progress =
    order.status === "cancelled"
      ? 0
      : Math.round(((currentIdx + 1) / STATUS_STEPS.length) * 100);
  const etaAt = new Date(
    new Date(order.placedAt).getTime() + order.etaMins * 60000
  );
  const minsLeft = Math.max(
    0,
    Math.round((etaAt.getTime() - Date.now()) / 60000)
  );

  if (order.status === "cancelled") {
    return (
      <div className="rounded-2xl border border-danger/30 bg-danger/5 p-5 text-center">
        <p className="text-4xl">🚫</p>
        <p className="mt-2 font-bold text-danger">Order cancelled</p>
        <p className="text-sm text-default-600">
          {timeOf(order.statusHistory[order.statusHistory.length - 1]?.at)}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-lg font-bold">
          {STATUS_STEPS[currentIdx]?.icon} {STATUS_STEPS[currentIdx]?.label}
        </h2>
        {order.status !== "delivered" && (
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
            ETA ~{minsLeft} min
          </span>
        )}
      </div>
      <p className="mb-4 text-sm text-default-500">
        {order.status === "delivered"
          ? "Enjoy your meal! 🍽️"
          : `Arriving by ${timeOf(etaAt.toISOString())} · ${order.deliveryAddress}`}
      </p>

      <div className="mb-5 h-2 overflow-hidden rounded-full bg-default-200">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className="space-y-0">
        {STATUS_STEPS.map((step, idx) => {
          const done = idx < currentIdx;
          const current = idx === currentIdx;
          const at = order.statusHistory.find((h) => h.status === step.status)?.at;
          return (
            <li key={step.status} className="relative flex gap-3 pb-5 last:pb-0">
              {idx < STATUS_STEPS.length - 1 && (
                <span
                  className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${
                    done ? "bg-primary" : "bg-default-200"
                  }`}
                />
              )}
              <span
                className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                  done
                    ? "bg-primary text-white"
                    : current
                      ? "animate-pulse bg-primary text-white ring-4 ring-primary/20"
                      : "bg-default-100 text-default-400"
                }`}
              >
                {done ? <FaCheck className="h-3.5 w-3.5" /> : step.icon}
              </span>
              <div className="flex flex-1 items-center justify-between pt-1">
                <span
                  className={
                    current
                      ? "font-semibold"
                      : done
                        ? "text-default-700"
                        : "text-default-400"
                  }
                >
                  {step.label}
                </span>
                {at && <span className="text-xs text-default-500">{timeOf(at)}</span>}
              </div>
            </li>
          );
        })}
      </ol>

      {order.rider && (
        <div className="mt-5 flex items-center gap-3 rounded-xl bg-default-100 p-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-xl">
            🛵
          </span>
          <div className="flex-1">
            <p className="font-semibold">{order.rider.name}</p>
            <p className="flex items-center gap-1 text-xs text-default-600">
              Your rider
              {order.rider.rating != null && (
                <>
                  · <FaStar className="h-3 w-3 text-warning" />{" "}
                  {order.rider.rating.toFixed(1)}
                </>
              )}
            </p>
          </div>
          {order.rider.phone && (
            <a
              className="flex items-center gap-1 rounded-full bg-success px-3 py-1.5 text-sm font-medium text-white"
              href={`tel:${order.rider.phone}`}
            >
              <FaPhone className="h-3 w-3" /> Call
            </a>
          )}
        </div>
      )}

      <dl className="mt-5 space-y-1 border-t border-default-200 pt-3 text-sm">
        {order.items.map((item) => (
          <div key={item.foodId} className="flex justify-between">
            <dt className="text-default-600">
              {item.name} × {item.qty}
            </dt>
            <dd>{formatPrice(item.price * item.qty)}</dd>
          </div>
        ))}
        <div className="flex justify-between">
          <dt className="text-default-600">Delivery fee</dt>
          <dd>{order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-default-600">Rider tip 🛵</dt>
          <dd>{formatPrice(order.tip)}</dd>
        </div>
        <div className="flex justify-between border-t border-default-200 pt-2 font-bold">
          <dt>Total</dt>
          <dd>{formatPrice(order.total)}</dd>
        </div>
      </dl>
    </div>
  );
}
