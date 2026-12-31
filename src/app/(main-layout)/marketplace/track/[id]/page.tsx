"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaArrowLeft, FaStar } from "react-icons/fa";
import { toast } from "sonner";

import CartBadge from "@/src/components/marketplace/CartBadge";
import OrderTracker from "@/src/components/marketplace/OrderTracker";
import StripeCardForm from "@/src/components/marketplace/StripeCardForm";
import { formatPrice, nextStatus, statusLabel } from "@/src/lib/marketplace";
import {
  addTip,
  advanceOrderStatus,
  cancelOrder,
  confirmOrderPayment,
  createOrderPaymentIntent,
  createTipPaymentIntent,
  getOrderTracking,
  savePendingPaymentReturn,
  submitReview,
  takePendingPaymentReturn,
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
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [payment, setPayment] = useState<{
    clientSecret: string;
    amount: number;
    kind: "order" | "tip";
    tipAmount?: number;
  } | null>(null);
  const prevStatus = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    let result: Order | null;
    try {
      result = await getOrderTracking(params.id);
    } catch (err: any) {
      // Auth errors surface instead of looking like "order not found".
      toast.error(
        err?.status === 401 || err?.status === 403
          ? "Please log in again to track this order."
          : err?.message || "Could not load this order."
      );
      setLoading(false);
      return;
    }
    if (result) {
      if (prevStatus.current && prevStatus.current !== result.status) {
        toast.info(`Order update: ${statusLabel(result.status)}`);
      }
      prevStatus.current = result.status;
    }
    setOrder(result);
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 15000);
    return () => clearInterval(interval);
  }, [refresh]);

  // Stripe redirect return: confirm the payment server-side, then
  // strip the payment params from the URL.
  const returnHandled = useRef(false);
  useEffect(() => {
    if (returnHandled.current) return;
    const search = new URLSearchParams(window.location.search);
    const paymentIntentId = search.get("payment_intent");
    if (!paymentIntentId) return;
    returnHandled.current = true;
    const redirectStatus = search.get("redirect_status");
    window.history.replaceState(null, "", window.location.pathname);
    const pendingInfo = takePendingPaymentReturn();
    if (redirectStatus && redirectStatus !== "succeeded") {
      toast.error(
        "Payment was not completed. If money was deducted, check this order before paying again."
      );
      return;
    }
    const isTip =
      pendingInfo?.kind === "tip" && pendingInfo.orderId === params.id;
    confirmOrderPayment(params.id, {
      paymentIntentId,
      ...(isTip
        ? { type: "tip" as const, amount: pendingInfo?.tipAmount }
        : {}),
    })
      .then((updated) => {
        prevStatus.current = updated.status;
        setOrder(updated);
        toast.success(isTip ? "Tip paid — rider says thanks! 🛵" : "Payment successful! 🎉");
      })
      .catch((err: any) => {
        toast.error(
          err?.message ||
            "Payment confirmation failed. If money was deducted, do not pay again — refresh this page."
        );
        refresh();
      });
  }, [params.id, refresh]);

  const run = async (fn: () => Promise<Order>, success?: string) => {
    setBusy(true);
    try {
      const updated = await fn();
      prevStatus.current = updated.status;
      setOrder(updated);
      if (success) toast.success(success);
    } catch (err: any) {
      toast.error(err?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddTip = async (amount: number) => {
    if (!order) return;
    // Card orders pay the extra tip through Stripe; COD adds it directly.
    if (order.paymentMethod === "card" && !order.isLocal) {
      setBusy(true);
      try {
        const { clientSecret } = await createTipPaymentIntent(order.id, amount);
        savePendingPaymentReturn({ orderId: order.id, kind: "tip", tipAmount: amount });
        setPayment({ clientSecret, amount, kind: "tip", tipAmount: amount });
      } catch (err: any) {
        toast.error(
          err?.status === 503
            ? "Card payment is not available right now (Stripe not configured)."
            : err?.message || "Could not start tip payment"
        );
      } finally {
        setBusy(false);
      }
      return;
    }
    await run(
      () => addTip(order.id, amount),
      `Added ${formatPrice(amount)} tip — rider says thanks! 🛵`
    );
  };

  const handlePayNow = async () => {
    if (!order) return;
    setBusy(true);
    try {
      const { clientSecret } = await createOrderPaymentIntent(order.id);
      savePendingPaymentReturn({ orderId: order.id, kind: "order" });
      setPayment({ clientSecret, amount: order.total, kind: "order" });
    } catch (err: any) {
      toast.error(
        err?.status === 503
          ? "Card payment is not available right now (Stripe not configured on the server)."
          : err?.message || "Could not start payment"
      );
    } finally {
      setBusy(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    if (!order || !payment) return;
    const current = payment;
    takePendingPaymentReturn();
    setPayment(null);
    await run(
      () =>
        confirmOrderPayment(order.id, {
          paymentIntentId,
          ...(current.kind === "tip"
            ? { type: "tip" as const, amount: current.tipAmount }
            : {}),
        }),
      current.kind === "tip"
        ? `Tip paid — rider says thanks! 🛵`
        : "Payment successful! 🎉"
    );
  };

  const handleSimulate = async () => {
    if (!order) return;
    const next = nextStatus(order.status);
    if (!next) return;
    await run(() =>
      advanceOrderStatus(order.id, next, {
        // Demo: auto-send the delivery code for the delivered step.
        deliveryCode: next === "delivered" ? order.deliveryCode : undefined,
      })
    );
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-6">
        <div className="h-96 animate-pulse rounded-2xl bg-default-100" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-6 pb-6 text-center">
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
  const canCancel = order.status === "placed" || order.status === "confirmed";
  const terminalBad = order.status === "cancelled" || order.status === "rejected";
  const paymentPending =
    order.paymentMethod === "card" &&
    order.paymentStatus === "unpaid" &&
    !terminalBad;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-6 pb-6">
      <div className="mb-4 flex items-center justify-between">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-default-600 hover:text-primary"
          href="/marketplace/orders"
        >
          <FaArrowLeft /> My orders
        </Link>
        <CartBadge />
      </div>
      <h1 className="mb-1 text-2xl font-extrabold">Track your order</h1>
      <p className="mb-5 text-sm text-default-500">
        Order #{order.id.slice(-6).toUpperCase()}
        {order.isLocal ? " · offline order (saved on this device)" : ""}
      </p>

      <OrderTracker order={order} />

      {paymentPending && (
        <div className="mt-4 rounded-2xl border border-warning/40 bg-warning/10 p-5 shadow-sm">
          <h2 className="font-bold">⏳ Payment pending</h2>
          <p className="mt-1 text-sm text-default-700">
            This card order ({formatPrice(order.total)}) hasn&apos;t been paid
            yet. Pay now to confirm it, or cancel the order.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {!order.isLocal && (
              <button
                className="rounded-full bg-primary px-5 py-2.5 font-semibold text-white disabled:opacity-50"
                disabled={busy}
                onClick={handlePayNow}
              >
                Pay now {formatPrice(order.total)}
              </button>
            )}
            {canCancel && (
              <button
                className="rounded-full border border-danger px-5 py-2.5 font-medium text-danger disabled:opacity-50"
                disabled={busy}
                onClick={() => run(() => cancelOrder(order.id), "Order cancelled")}
              >
                Cancel order
              </button>
            )}
          </div>
        </div>
      )}

      {!terminalBad && (
        <div className="mt-4 rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
          <h2 className="font-bold">
            {order.status === "delivered"
              ? "Thank your rider 💚"
              : "Add extra tip 🛵"}
          </h2>
          <p className="mb-3 text-sm text-default-500">
            Current tip: {formatPrice(order.tip)}. Extra tips go 100% to the
            rider.
            {order.paymentMethod === "card" && !order.isLocal
              ? " Card tips are paid securely via Stripe."
              : ""}
            {paymentPending
              ? " Pay for this order first, then you can add a tip."
              : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {EXTRA_TIPS.map((amount) => (
              <button
                key={amount}
                className="rounded-full border border-primary px-4 py-2 font-semibold text-primary transition hover:bg-primary hover:text-white disabled:opacity-50"
                disabled={busy || paymentPending}
                onClick={() => handleAddTip(amount)}
              >
                +{formatPrice(amount)}
              </button>
            ))}
          </div>
        </div>
      )}

      {order.status === "delivered" && (
        <div className="mt-4 rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
          {order.review ? (
            <>
              <h2 className="font-bold">Your review ⭐</h2>
              <p className="mt-2 flex gap-1" aria-label={`${order.review.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <FaStar
                    key={star}
                    className={
                      star <= (order.review?.rating ?? 0)
                        ? "text-warning"
                        : "text-default-300"
                    }
                  />
                ))}
              </p>
              {order.review.comment && (
                <p className="mt-2 text-sm text-default-600">
                  “{order.review.comment}”
                </p>
              )}
              <p className="mt-1 text-xs text-default-500">
                Thanks for reviewing!
              </p>
            </>
          ) : (
            <>
              <h2 className="font-bold">How was your food? ⭐</h2>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 transition active:scale-90"
                    onClick={() => setRating(star)}
                  >
                    <FaStar
                      className={`h-7 w-7 ${star <= rating ? "text-warning" : "text-default-300"}`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                className="mt-3 w-full rounded-xl border border-default-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
                placeholder="Write a short review (optional)"
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button
                className="mt-3 rounded-full bg-primary px-5 py-2.5 font-semibold text-white disabled:opacity-50"
                disabled={busy}
                onClick={() =>
                  run(
                    () => submitReview(order.id, rating, comment.trim() || undefined),
                    "Thanks for your review! ⭐"
                  )
                }
              >
                Submit review
              </button>
            </>
          )}
        </div>
      )}

      {canCancel && !paymentPending && (
        <button
          className="mt-4 rounded-full border border-danger px-4 py-2 text-sm font-medium text-danger disabled:opacity-50"
          disabled={busy}
          onClick={() => run(() => cancelOrder(order.id), "Order cancelled")}
        >
          Cancel order
        </button>
      )}

      {process.env.NODE_ENV === "development" &&
        !terminalBad &&
        order.status !== "delivered" && (
        <details className="mt-6 rounded-2xl border border-dashed border-default-300 p-4 text-sm text-default-500">
          <summary className="cursor-pointer font-medium">
            🧪 Demo controls
          </summary>
          <p className="mt-2">
            Until seller/rider apps are live, simulate the next step through
            the real API. The delivered step sends your delivery code
            automatically.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {next && (
              <button
                className="rounded-full border border-default-400 px-4 py-2 font-medium disabled:opacity-50"
                disabled={busy}
                onClick={handleSimulate}
              >
                Simulate: {statusLabel(next)}
              </button>
            )}
            {(order.status === "placed" || order.status === "confirmed") && (
              <button
                className="rounded-full border border-danger/60 px-4 py-2 font-medium text-danger disabled:opacity-50"
                disabled={busy}
                onClick={() =>
                  run(
                    () => advanceOrderStatus(order.id, "rejected"),
                    "Order rejected (demo)"
                  )
                }
              >
                Simulate reject
              </button>
            )}
            {canCancel && (
              <button
                className="rounded-full border border-danger/60 px-4 py-2 font-medium text-danger disabled:opacity-50"
                disabled={busy}
                onClick={() => run(() => cancelOrder(order.id), "Order cancelled")}
              >
                Simulate cancel
              </button>
            )}
          </div>
        </details>
      )}

      {payment && (
        <StripeCardForm
          amount={payment.amount}
          clientSecret={payment.clientSecret}
          title={payment.kind === "tip" ? "Pay rider tip" : "Pay for your order"}
          onClose={() => setPayment(null)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}
