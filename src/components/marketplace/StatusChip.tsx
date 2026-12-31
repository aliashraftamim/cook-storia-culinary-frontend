"use client";

import { STATUS_COLORS, paymentLabel, paymentStatusLabel, statusLabel } from "@/src/lib/marketplace";
import type { Order } from "@/src/types/marketplace";

export function StatusChip({ status }: { status: Order["status"] }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}

export function PaymentBadge({ order }: { order: Order }) {
  const paid = order.paymentStatus === "paid";
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        paid
          ? "bg-success/10 text-success"
          : order.paymentStatus === "refunded"
            ? "bg-default-100 text-default-600"
            : "bg-warning/10 text-warning-700 dark:text-warning"
      }`}
    >
      {paymentLabel(order.paymentMethod)} · {paymentStatusLabel(order.paymentStatus)}
    </span>
  );
}
