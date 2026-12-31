"use client";

import { useState } from "react";
import { FaMinus, FaPlus, FaShoppingBag } from "react-icons/fa";

import { calcTotals, formatPrice } from "@/src/lib/marketplace";
import type { CartItem, FoodItem } from "@/src/types/marketplace";
import TipSelector from "./TipSelector";

interface Props {
  cart: CartItem[];
  placing: boolean;
  onAdd: (food: FoodItem) => void;
  onDecrement: (food: FoodItem) => void;
  onPlaceOrder: (input: {
    tipPercent: number;
    customTip: number | null;
    deliveryAddress: string;
    phone: string;
  }) => void;
}

export default function CartPanel({
  cart,
  placing,
  onAdd,
  onDecrement,
  onPlaceOrder,
}: Props) {
  const [tipPercent, setTipPercent] = useState(10);
  const [customTip, setCustomTip] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [addressError, setAddressError] = useState("");

  const totals = calcTotals(cart, tipPercent, customTip);

  if (cart.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-default-300 p-6 text-center text-default-500">
        <FaShoppingBag className="mx-auto mb-2 h-8 w-8 opacity-50" />
        <p className="font-medium">Your cart is empty</p>
        <p className="text-sm">Add some food to get started 🍽️</p>
      </div>
    );
  }

  const handlePlace = () => {
    if (address.trim().length < 3) {
      setAddressError("Please enter your delivery address");
      return;
    }
    setAddressError("");
    onPlaceOrder({
      tipPercent,
      customTip,
      deliveryAddress: address.trim(),
      phone: phone.trim(),
    });
  };

  return (
    <div className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
        <FaShoppingBag className="text-primary" /> Your order
      </h2>

      <ul className="mb-4 space-y-3">
        {cart.map(({ food, qty }) => (
          <li key={food.id} className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden>
              {food.image.startsWith("http") ? "🍽️" : food.image}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{food.name}</p>
              <p className="text-xs text-default-500">
                {formatPrice(food.price)} × {qty}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                aria-label={`Remove one ${food.name}`}
                className="rounded-full border border-default-300 p-1 hover:border-primary"
                onClick={() => onDecrement(food)}
              >
                <FaMinus className="h-3 w-3" />
              </button>
              <span className="min-w-[1.25rem] text-center text-sm font-semibold">
                {qty}
              </span>
              <button
                aria-label={`Add one ${food.name}`}
                className="rounded-full border border-default-300 p-1 hover:border-primary"
                onClick={() => onAdd(food)}
              >
                <FaPlus className="h-3 w-3" />
              </button>
            </div>
            <span className="w-16 text-right text-sm font-semibold">
              {formatPrice(food.price * qty)}
            </span>
          </li>
        ))}
      </ul>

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

      <div className="mb-4 space-y-2">
        <input
          className="w-full rounded-xl border border-default-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
          placeholder="Delivery address (house, road, area) *"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        {addressError && <p className="text-xs text-danger">{addressError}</p>}
        <input
          className="w-full rounded-xl border border-default-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
          inputMode="tel"
          placeholder="Phone number (optional)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <dl className="space-y-1 border-t border-default-200 pt-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-default-600">Subtotal</dt>
          <dd>{formatPrice(totals.subtotal)}</dd>
        </div>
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

      <button
        className="mt-4 w-full rounded-full bg-primary py-3 font-semibold text-white transition hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
        disabled={placing}
        onClick={handlePlace}
      >
        {placing ? "Placing order…" : `Place order · ${formatPrice(totals.total)}`}
      </button>
      <p className="mt-2 text-center text-xs text-default-500">
        Cash on delivery
      </p>
    </div>
  );
}
