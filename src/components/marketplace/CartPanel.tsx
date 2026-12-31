"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  FaMinus,
  FaPlus,
  FaShoppingBag,
  FaTag,
  FaTimes,
  FaTrash,
} from "react-icons/fa";

import {
  FREE_DELIVERY_ABOVE,
  MAX_QTY,
  MIN_ORDER,
  calcTotals,
  formatPrice,
  loadCheckoutPrefs,
  saveCheckoutPrefs,
} from "@/src/lib/marketplace";
import { validateCoupon } from "@/src/services/MarketplaceService";
import type { CartItem, FoodItem, PaymentMethod } from "@/src/types/marketplace";
import TipSelector from "./TipSelector";

export interface CheckoutInput {
  tipPercent: number;
  customTip: number | null;
  deliveryAddress: string;
  phone: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  discount: number;
  deliveryInstructions?: string;
}

interface Props {
  cart: CartItem[];
  placing: boolean;
  onAdd: (food: FoodItem) => void;
  onDecrement: (food: FoodItem) => void;
  onRemove: (food: FoodItem) => void;
  onClear: () => void;
  onPlaceOrder: (input: CheckoutInput) => void;
}

/**
 * Full checkout panel — used ONLY on /marketplace/cart (the dedicated
 * checkout place). Browse page shows a summary + link here.
 */
export default function CartPanel({
  cart,
  placing,
  onAdd,
  onDecrement,
  onRemove,
  onClear,
  onPlaceOrder,
}: Props) {
  const [tipPercent, setTipPercent] = useState(10);
  const [customTip, setCustomTip] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cash_on_delivery");
  const [addressError, setAddressError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const prefsLoaded = useRef(false);

  useEffect(() => {
    if (prefsLoaded.current) return;
    prefsLoaded.current = true;
    const prefs = loadCheckoutPrefs();
    setAddress(prefs.address);
    setPhone(prefs.phone);
  }, []);

  const totals = calcTotals(cart, tipPercent, customTip, discount);
  const belowMin = totals.subtotal > 0 && totals.subtotal < MIN_ORDER;
  const freeProgress = Math.min(100, (totals.subtotal / FREE_DELIVERY_ABOVE) * 100);

  // Keep an applied coupon's discount in sync when the cart changes.
  useEffect(() => {
    if (!appliedCoupon) return;
    let cancelled = false;
    validateCoupon(appliedCoupon, totals.subtotal).then((res) => {
      if (cancelled) return;
      if (res.valid) setDiscount(res.discount);
      else {
        setAppliedCoupon(null);
        setDiscount(0);
        setCouponMsg({ ok: false, text: res.message });
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totals.subtotal, appliedCoupon]);

  if (cart.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-default-300 p-10 text-center text-default-500">
        <p className="text-5xl">🛒</p>
        <p className="mt-3 font-semibold text-foreground">Your cart is empty</p>
        <p className="mb-5 text-sm">Add some delicious food to get started 🍽️</p>
        <Link
          className="inline-block rounded-full bg-primary px-6 py-2.5 font-semibold text-white"
          href="/marketplace"
        >
          Browse food
        </Link>
      </div>
    );
  }

  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code || couponBusy) return;
    setCouponBusy(true);
    try {
      const res = await validateCoupon(code, totals.subtotal);
      if (res.valid) {
        setAppliedCoupon(code.toUpperCase());
        setDiscount(res.discount);
        setCouponMsg({
          ok: true,
          text: res.message || `Coupon applied — you save ${formatPrice(res.discount)}`,
        });
      } else {
        setAppliedCoupon(null);
        setDiscount(0);
        setCouponMsg({ ok: false, text: res.message || "Invalid coupon code" });
      }
    } finally {
      setCouponBusy(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setDiscount(0);
    setCouponInput("");
    setCouponMsg(null);
  };

  const handlePlace = () => {
    if (address.trim().length < 3) {
      setAddressError("Please enter your delivery address");
      return;
    }
    if (belowMin) return;
    setAddressError("");
    saveCheckoutPrefs({ address: address.trim(), phone: phone.trim() });
    onPlaceOrder({
      tipPercent,
      customTip,
      deliveryAddress: address.trim(),
      phone: phone.trim(),
      paymentMethod,
      couponCode: appliedCoupon ?? undefined,
      discount: totals.discount,
      deliveryInstructions: instructions.trim() || undefined,
    });
  };

  const inputCls =
    "w-full rounded-xl border border-default-300 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-primary";

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      {/* Items */}
      <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm xl:col-start-1">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FaShoppingBag className="text-primary" /> Your items
          </h2>
          <button
            className="flex items-center gap-1 text-sm font-medium text-danger"
            onClick={onClear}
          >
            <FaTrash className="h-3 w-3" /> Clear cart
          </button>
        </div>
        <ul className="space-y-3">
          {cart.map(({ food, qty }) => (
            <li key={food.id} className="flex items-center gap-3">
              <span
                aria-hidden
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-default-100 text-2xl"
              >
                {food.image.startsWith("http") ? "🍽️" : food.image}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{food.name}</p>
                <p className="text-xs text-default-500">
                  {formatPrice(food.price)} × {qty} · {food.kitchenName}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  aria-label={`Remove one ${food.name}`}
                  className="rounded-full border border-default-300 p-1.5 hover:border-primary"
                  onClick={() => onDecrement(food)}
                >
                  <FaMinus className="h-3 w-3" />
                </button>
                <span className="min-w-[1.25rem] text-center text-sm font-semibold">
                  {qty}
                </span>
                <button
                  aria-label={`Add one ${food.name}`}
                  className="rounded-full border border-default-300 p-1.5 hover:border-primary disabled:opacity-40"
                  disabled={qty >= MAX_QTY || (food.stock != null && qty >= food.stock)}
                  onClick={() => onAdd(food)}
                >
                  <FaPlus className="h-3 w-3" />
                </button>
              </div>
              <span className="w-16 shrink-0 text-right text-sm font-semibold">
                {formatPrice(food.price * qty)}
              </span>
              <button
                aria-label={`Remove ${food.name} from cart`}
                className="shrink-0 rounded-full p-1 text-default-400 hover:text-danger"
                onClick={() => onRemove(food)}
              >
                <FaTimes className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <Link
          className="mt-4 inline-block text-sm font-semibold text-primary"
          href="/marketplace"
        >
          + Add more items
        </Link>
      </section>

      {/* Bill + coupon */}
      <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm xl:sticky xl:top-24 xl:col-start-2 xl:row-span-2">
        <h2 className="mb-3 text-lg font-bold">Bill summary</h2>

        <div className="mb-4">
          {totals.deliveryFee === 0 ? (
            <p className="text-sm font-medium text-success">
              🎉 You unlocked FREE delivery!
            </p>
          ) : (
            <p className="text-sm text-default-600">
              Add{" "}
              <span className="font-bold text-foreground">
                {formatPrice(FREE_DELIVERY_ABOVE - totals.subtotal)}
              </span>{" "}
              more for FREE delivery (orders ≥ {formatPrice(FREE_DELIVERY_ABOVE)})
            </p>
          )}
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-default-200">
            <div
              className="h-full rounded-full bg-success transition-all duration-500"
              style={{ width: `${freeProgress}%` }}
            />
          </div>
        </div>

        <div className="mb-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <FaTag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-default-400" />
              <input
                className={`${inputCls} pl-9 uppercase`}
                placeholder="Coupon code (try SAVORIA10)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
              />
            </div>
            {appliedCoupon ? (
              <button
                className="shrink-0 rounded-xl border border-danger px-4 text-sm font-semibold text-danger"
                onClick={removeCoupon}
              >
                Remove
              </button>
            ) : (
              <button
                className="shrink-0 rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-50"
                disabled={couponBusy || !couponInput.trim()}
                onClick={applyCoupon}
              >
                {couponBusy ? "…" : "Apply"}
              </button>
            )}
          </div>
          {couponMsg && (
            <p
              className={`mt-2 text-sm ${couponMsg.ok ? "text-success" : "text-danger"}`}
            >
              {couponMsg.text}
            </p>
          )}
        </div>

        <div className="mb-4 border-t border-default-200 pt-4">
          <TipSelector
            customTip={customTip}
            subtotal={totals.subtotal}
            tipPercent={tipPercent}
            onChange={(pct, custom) => {
              setTipPercent(pct);
              setCustomTip(custom);
            }}
          />
        </div>

        <dl className="space-y-1.5 border-t border-default-200 pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-default-600">Subtotal</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-success">
              <dt>Discount{appliedCoupon ? ` (${appliedCoupon})` : ""}</dt>
              <dd>−{formatPrice(totals.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-default-600">Delivery fee</dt>
            <dd>
              {totals.deliveryFee === 0 ? (
                <span className="font-medium text-success">FREE</span>
              ) : (
                formatPrice(totals.deliveryFee)
              )}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-default-600">Rider tip</dt>
            <dd>{formatPrice(totals.tip)}</dd>
          </div>
          <div className="flex justify-between border-t border-default-200 pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
        </dl>
        {belowMin && (
          <p className="mt-3 rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning-700 dark:text-warning">
            Minimum order is {formatPrice(MIN_ORDER)} — add{" "}
            {formatPrice(MIN_ORDER - totals.subtotal)} more to checkout.
          </p>
        )}
      </section>

      {/* Delivery + payment */}
      <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm xl:col-start-1">
        <h2 className="mb-3 text-lg font-bold">Delivery &amp; payment</h2>
        <div className="space-y-2">
          <input
            className={inputCls}
            placeholder="Delivery address (house, road, area) *"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          {addressError && <p className="text-xs text-danger">{addressError}</p>}
          <input
            className={inputCls}
            inputMode="tel"
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            className={inputCls}
            placeholder="Delivery instructions (optional) — e.g. ring the bell twice"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
          />
        </div>

        <div className="mt-4 space-y-2" role="radiogroup" aria-label="Payment method">
          {(
            [
              {
                value: "cash_on_delivery",
                label: "💵 Cash on Delivery",
                hint: "Pay the rider when your food arrives",
              },
              {
                value: "card",
                label: "💳 Card (Stripe)",
                hint: "Pay now securely by card",
              },
            ] as { value: PaymentMethod; label: string; hint: string }[]
          ).map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition ${
                paymentMethod === opt.value
                  ? "border-primary bg-primary/5"
                  : "border-default-200 hover:border-default-300"
              }`}
            >
              <input
                checked={paymentMethod === opt.value}
                className="h-4 w-4 accent-current"
                name="paymentMethod"
                type="radio"
                value={opt.value}
                onChange={() => setPaymentMethod(opt.value)}
              />
              <span className="flex-1">
                <span className="block text-sm font-semibold">{opt.label}</span>
                <span className="block text-xs text-default-500">{opt.hint}</span>
              </span>
            </label>
          ))}
        </div>

        <button
          className="mt-4 w-full rounded-full bg-primary py-3.5 font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
          disabled={placing || belowMin}
          onClick={handlePlace}
        >
          {placing
            ? "Placing order…"
            : paymentMethod === "card"
              ? `Place order & pay ${formatPrice(totals.total)}`
              : `Place order · ${formatPrice(totals.total)}`}
        </button>
        <p className="mt-2 text-center text-xs text-default-500">
          {paymentMethod === "card"
            ? "You'll enter card details on the next step (Stripe)."
            : "Cash on delivery — keep the amount ready for the rider."}
        </p>
      </section>
    </div>
  );
}
