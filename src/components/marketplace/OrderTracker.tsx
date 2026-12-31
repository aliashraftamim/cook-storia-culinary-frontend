"use client";

import { FaCheck, FaPhone, FaStar } from "react-icons/fa";

import { STATUS_STEPS, formatPrice } from "@/src/lib/marketplace";
import type { Order } from "@/src/types/marketplace";
import { PaymentBadge } from "./StatusChip";

const timeOf = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "";

export default function OrderTracker({ order }: { order: Order }) {
  const terminalBad = order.status === "cancelled" || order.status === "rejected";
  const currentIdx = STATUS_STEPS.findIndex((s) => s.status === order.status);
  const progress = terminalBad
    ? 0
    : Math.round(((currentIdx + 1) / STATUS_STEPS.length) * 100);
  const etaAt = new Date(
    new Date(order.placedAt).getTime() + order.etaMins * 60000
  );
  const minsLeft = Math.max(
    0,
    Math.round((etaAt.getTime() - Date.now()) / 60000)
  );
  const showCode =
    order.deliveryCode && !terminalBad && order.status !== "delivered";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
        {terminalBad ? (
          <div className="text-center">
            <p className="text-4xl">{order.status === "rejected" ? "🙏" : "🚫"}</p>
            <p className="mt-2 font-bold text-danger">
              {order.status === "rejected"
                ? "Order rejected by kitchen"
                : "Order cancelled"}
            </p>
            <p className="text-sm text-default-600">
              {timeOf(order.statusHistory[order.statusHistory.length - 1]?.at)}
              {order.paymentStatus === "refunded"
                ? " · Payment refunded"
                : ""}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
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

            <div className="mb-5 h-2.5 overflow-hidden rounded-full bg-default-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-success transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>

            <ol>
              {STATUS_STEPS.map((step, idx) => {
                const done = idx < currentIdx;
                const current = idx === currentIdx;
                const at = order.statusHistory.find(
                  (h) => h.status === step.status
                )?.at;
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
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pt-1">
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
                      {at && (
                        <span className="shrink-0 text-xs text-default-500">
                          {timeOf(at)}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </>
        )}

        {order.rider && !terminalBad && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-default-100 p-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl">
              🛵
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{order.rider.name}</p>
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
                className="flex shrink-0 items-center gap-1 rounded-full bg-success px-4 py-2 text-sm font-medium text-white"
                href={`tel:${order.rider.phone}`}
              >
                <FaPhone className="h-3 w-3" /> Call
              </a>
            )}
          </div>
        )}
      </div>

      {showCode && (
        <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-5 text-center shadow-sm">
          <p className="text-sm font-medium text-default-600">
            🔐 Share this code with the rider
          </p>
          <p className="mt-1 text-5xl font-extrabold tracking-[0.3em] text-primary">
            {order.deliveryCode}
          </p>
          <p className="mt-1 text-xs text-default-500">
            The rider needs this code to complete your delivery.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Order details</h2>
          <PaymentBadge order={order} />
        </div>
        <dl className="space-y-1.5 text-sm">
          {order.items.map((item) => (
            <div key={item.foodId} className="flex justify-between gap-2">
              <dt className="min-w-0 truncate text-default-600">
                {item.image ? `${item.image} ` : ""}
                {item.name} × {item.qty}
              </dt>
              <dd className="shrink-0">{formatPrice(item.price * item.qty)}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t border-default-200 pt-2">
            <dt className="text-default-600">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-success">
              <dt>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt>
              <dd>−{formatPrice(order.discount)}</dd>
            </div>
          )}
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
        {order.deliveryInstructions && (
          <p className="mt-3 rounded-xl bg-default-100 px-3 py-2 text-sm text-default-600">
            📝 {order.deliveryInstructions}
          </p>
        )}
      </div>
    </div>
  );
}
