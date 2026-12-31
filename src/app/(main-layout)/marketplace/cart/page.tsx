"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaArrowLeft, FaShoppingCart } from "react-icons/fa";
import { toast } from "sonner";

import CartBadge from "@/src/components/marketplace/CartBadge";
import CartPanel, {
  type CheckoutInput,
} from "@/src/components/marketplace/CartPanel";
import StripeCardForm from "@/src/components/marketplace/StripeCardForm";
import { MAX_QTY, formatPrice, loadCart, saveCart } from "@/src/lib/marketplace";
import {
  cancelOrder,
  confirmOrderPayment,
  createOrderPaymentIntent,
  placeOrder,
  savePendingPaymentReturn,
  takePendingPaymentReturn,
} from "@/src/services/MarketplaceService";
import type { CartItem, FoodItem, Order } from "@/src/types/marketplace";

interface PendingPayment {
  order: Order;
  input: CheckoutInput;
  cartSnapshot: CartItem[];
}

/**
 * /marketplace/cart — THE dedicated checkout place.
 * Card flow: place order (unpaid) → payment-intent → Stripe Elements →
 * confirmPayment → confirm-payment → tracking. Cart is only cleared after
 * payment succeeds (or a COD order is placed).
 */
export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [pending, setPending] = useState<PendingPayment | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
  const [stripeUnavailable, setStripeUnavailable] = useState(false);
  const [unconfirmedIntentId, setUnconfirmedIntentId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCart(loadCart());
    setLoaded(true);
  }, []);

  // Stripe redirect return to the cart page: confirm server-side and
  // go to tracking. The order id comes from the saved pending info.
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
        "Payment was not completed. Your cart is untouched — try paying again from My Orders."
      );
      return;
    }
    if (!pendingInfo?.orderId) {
      toast.info("Payment received — check My Orders for your order status.");
      router.push("/marketplace/orders");
      return;
    }
    confirmOrderPayment(pendingInfo.orderId, { paymentIntentId })
      .then(() => {
        setCart([]);
        saveCart([]);
        toast.success("Payment successful — order placed! 🎉");
        router.push(`/marketplace/track/${pendingInfo.orderId}`);
      })
      .catch((err: any) => {
        toast.error(
          err?.message ||
            "Payment confirmation failed. If money was deducted, do not pay again — check My Orders."
        );
        router.push(`/marketplace/track/${pendingInfo.orderId}`);
      });
  }, [router]);

  useEffect(() => {
    if (loaded) saveCart(cart);
  }, [cart, loaded]);

  const addToCart = (food: FoodItem) =>
    setCart((prev) =>
      prev.map((i) =>
        i.food.id === food.id &&
        i.qty < MAX_QTY &&
        (food.stock == null || i.qty < food.stock)
          ? { ...i, qty: i.qty + 1 }
          : i
      )
    );
  const decrement = (food: FoodItem) =>
    setCart((prev) =>
      prev
        .map((i) => (i.food.id === food.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );
  const remove = (food: FoodItem) =>
    setCart((prev) => prev.filter((i) => i.food.id !== food.id));

  const finishToTracking = (order: Order, message: string) => {
    setCart([]);
    saveCart([]);
    setPending(null);
    setClientSecret(null);
    toast.success(message);
    router.push(`/marketplace/track/${order.id}`);
  };

  const openPayment = async (pendingPayment: PendingPayment) => {
    setPaymentMessage(null);
    setStripeUnavailable(false);
    try {
      const { clientSecret: secret } = await createOrderPaymentIntent(
        pendingPayment.order.id
      );
      savePendingPaymentReturn({
        orderId: pendingPayment.order.id,
        kind: "order",
      });
      if (!secret) throw new Error("No client secret returned");
      setClientSecret(secret);
    } catch (err: any) {
      if (err?.status === 503) {
        setStripeUnavailable(true);
        setPaymentMessage(
          "Card payment is not available right now (Stripe is not configured on the server). You can switch this order to Cash on Delivery instead."
        );
      } else {
        setPaymentMessage(
          err?.message ||
            "Could not start card payment. Your order is saved as unpaid — try Pay now again, or switch to Cash on Delivery."
        );
      }
    }
  };

  const handlePlaceOrder = async (input: CheckoutInput) => {
    if (placing || pending) return;
    setPlacing(true);
    try {
      const order = await placeOrder({ cart, ...input });
      if (input.paymentMethod !== "card") {
        finishToTracking(
          order,
          order.isLocal
            ? "Order placed (offline mode — saved on this device)"
            : "Order placed! 🎉"
        );
        return;
      }
      // Card: order exists unpaid; cart stays until payment succeeds.
      const pendingPayment: PendingPayment = {
        order,
        input,
        cartSnapshot: cart,
      };
      setPending(pendingPayment);
      if (order.isLocal) {
        setStripeUnavailable(true);
        setPaymentMessage(
          "Card payment needs the marketplace server, which is unreachable right now (offline order). Switch to Cash on Delivery to complete this order."
        );
        return;
      }
      await openPayment(pendingPayment);
    } catch (err: any) {
      toast.error(err?.message || "Could not place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    if (!pending) return;
    takePendingPaymentReturn();
    try {
      const order = await confirmOrderPayment(pending.order.id, {
        paymentIntentId,
      });
      finishToTracking(order, "Payment successful — order placed! 🎉");
    } catch (err: any) {
      // Money moved but server confirmation failed: keep the intent id so
      // the user can retry confirmation without paying again.
      setClientSecret(null);
      setUnconfirmedIntentId(paymentIntentId);
      setPaymentMessage(
        "Your card was charged, but confirming with the server failed. Tap “Retry confirmation” — do not pay again."
      );
      toast.error(err?.message || "Payment confirmation failed");
    }
  };

  const retryConfirmation = async () => {
    if (!pending || !unconfirmedIntentId) return;
    setBusy(true);
    try {
      const order = await confirmOrderPayment(pending.order.id, {
        paymentIntentId: unconfirmedIntentId,
      });
      setUnconfirmedIntentId(null);
      finishToTracking(order, "Payment confirmed — order placed! 🎉");
    } catch (err: any) {
      toast.error(err?.message || "Still could not confirm. Please contact support.");
    } finally {
      setBusy(false);
    }
  };

  const switchToCod = async () => {
    if (!pending || busy) return;
    setBusy(true);
    try {
      await cancelOrder(pending.order.id);
      const order = await placeOrder({
        cart: pending.cartSnapshot,
        ...pending.input,
        paymentMethod: "cash_on_delivery",
      });
      finishToTracking(order, "Switched to Cash on Delivery — order placed! 🎉");
    } catch (err: any) {
      toast.error(
        err?.message ||
          "Could not switch to Cash on Delivery. Your unpaid order is still saved."
      );
    } finally {
      setBusy(false);
    }
  };

  const cancelPending = async () => {
    if (!pending || busy) return;
    setBusy(true);
    try {
      await cancelOrder(pending.order.id);
      setPending(null);
      setClientSecret(null);
      setPaymentMessage(null);
      setUnconfirmedIntentId(null);
      toast.success("Unpaid order cancelled. Your cart is still here.");
    } catch (err: any) {
      toast.error(err?.message || "Could not cancel the order");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-6 pb-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <Link
            className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-default-600 hover:text-primary"
            href="/marketplace"
          >
            <FaArrowLeft /> Marketplace
          </Link>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <FaShoppingCart className="text-primary" /> Your cart
          </h1>
          <p className="text-sm text-default-500">
            Review, pay and place your order 🛵
          </p>
        </div>
        <CartBadge />
      </div>

      {pending && paymentMessage && (
        <div className="mb-4 rounded-2xl border border-warning/40 bg-warning/10 p-5 shadow-sm">
          <h2 className="font-bold">
            {stripeUnavailable
              ? "💳 Card payment unavailable"
              : "⏳ Payment pending"}
          </h2>
          <p className="mt-1 text-sm text-default-700">{paymentMessage}</p>
          <p className="mt-1 text-sm text-default-600">
            Order #{pending.order.id.slice(-6).toUpperCase()} ·{" "}
            {formatPrice(pending.order.total)} · unpaid
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {unconfirmedIntentId ? (
              <button
                className="rounded-full bg-primary px-5 py-2.5 font-semibold text-white disabled:opacity-50"
                disabled={busy}
                onClick={retryConfirmation}
              >
                Retry confirmation
              </button>
            ) : (
              !stripeUnavailable && (
                <button
                  className="rounded-full bg-primary px-5 py-2.5 font-semibold text-white disabled:opacity-50"
                  disabled={busy}
                  onClick={() => openPayment(pending)}
                >
                  Pay now {formatPrice(pending.order.total)}
                </button>
              )
            )}
            {!unconfirmedIntentId && (
              <button
                className="rounded-full border border-primary px-5 py-2.5 font-semibold text-primary disabled:opacity-50"
                disabled={busy}
                onClick={switchToCod}
              >
                Switch to Cash on Delivery
              </button>
            )}
            <Link
              className="rounded-full border border-default-300 px-5 py-2.5 font-medium"
              href={`/marketplace/track/${pending.order.id}`}
            >
              Track order
            </Link>
            {!unconfirmedIntentId && (
              <button
                className="rounded-full border border-danger px-5 py-2.5 font-medium text-danger disabled:opacity-50"
                disabled={busy}
                onClick={cancelPending}
              >
                Cancel order
              </button>
            )}
          </div>
        </div>
      )}

      {!loaded ? (
        <div className="h-64 animate-pulse rounded-2xl bg-default-100" />
      ) : (
        <CartPanel
          cart={cart}
          placing={placing || !!pending}
          onAdd={addToCart}
          onClear={() => setCart([])}
          onDecrement={decrement}
          onPlaceOrder={handlePlaceOrder}
          onRemove={remove}
        />
      )}
      {pending && !paymentMessage && (
        <p className="mt-3 text-center text-sm text-default-500">
          Complete the card payment to finish placing your order…
        </p>
      )}

      {pending && clientSecret && (
        <StripeCardForm
          amount={pending.order.total}
          clientSecret={clientSecret}
          title="Pay for your order"
          onClose={() => {
            setClientSecret(null);
            setPaymentMessage(
              "Payment was cancelled — your order is saved as unpaid and your cart is untouched. Pay now, switch to Cash on Delivery, or cancel the order."
            );
          }}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}
