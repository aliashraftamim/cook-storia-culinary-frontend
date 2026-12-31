"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaArrowLeft, FaPlus, FaStore } from "react-icons/fa";
import { toast } from "sonner";

import CartBadge from "@/src/components/marketplace/CartBadge";
import { useUser } from "@/src/context/user.provider";
import { PaymentBadge, StatusChip } from "@/src/components/marketplace/StatusChip";
import {
  CATEGORIES,
  formatPrice,
  isFoodAvailable,
  statusLabel,
} from "@/src/lib/marketplace";
import {
  addFood,
  advanceOrderStatus,
  assignRider,
  getFoodItems,
  getSellerOrders,
  setFoodAvailability,
} from "@/src/services/MarketplaceService";
import type { FoodItem, Order, OrderStatus } from "@/src/types/marketplace";

const inputCls =
  "w-full rounded-xl border border-default-300 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-primary";
const btnPrimary =
  "rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 active:scale-95 disabled:opacity-50";
const btnOutline =
  "rounded-full border border-default-300 px-4 py-2 text-sm font-medium transition hover:border-primary active:scale-95 disabled:opacity-50";
const btnDanger =
  "rounded-full border border-danger px-4 py-2 text-sm font-medium text-danger transition active:scale-95 disabled:opacity-50";

export default function SellerDashboardPage() {
  const { user } = useUser();
  const [orders, setOrders] = useState<Order[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromApi, setFromApi] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [riderInputs, setRiderInputs] = useState<Record<string, { name: string; phone: string }>>({});
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const knownOrderIds = useRef<Set<string> | null>(null);

  const [foodForm, setFoodForm] = useState({
    name: "",
    price: "",
    category: "Biryani",
    kitchenName: "",
    description: "",
    image: "🍽️",
    prepTimeMins: "20",
  });

  // Kitchen name defaults to the seller's name (backend requires it).
  useEffect(() => {
    if (user?.name) {
      setFoodForm((prev) =>
        prev.kitchenName ? prev : { ...prev, kitchenName: user.name }
      );
    }
  }, [user?.name]);
  const [addingFood, setAddingFood] = useState(false);

  const refreshOrders = useCallback(async () => {
    let result;
    try {
      result = await getSellerOrders();
    } catch (err: any) {
      // Auth errors surface instead of looking like offline mode.
      setFromApi(false);
      setError(
        err?.status === 401 || err?.status === 403
          ? "Unauthorized — please log in again to see seller orders."
          : err?.message || "Could not load seller orders."
      );
      setLoading(false);
      return;
    }
    if (knownOrderIds.current) {
      const fresh = result.orders.filter(
        (o) => !knownOrderIds.current?.has(o.id) && o.status === "placed"
      );
      if (fresh.length > 0)
        toast.success(
          `🔔 ${fresh.length} new order${fresh.length > 1 ? "s" : ""} received!`
        );
    }
    knownOrderIds.current = new Set(result.orders.map((o) => o.id));
    setOrders(result.orders);
    setFromApi(result.fromApi);
    setError(result.fromApi ? null : result.error ?? null);
    setLoading(false);
  }, []);

  const refreshFoods = useCallback(async () => {
    // Include own unavailable foods so toggling one off doesn't make
    // it vanish from the menu after reload.
    const { foods: result } = await getFoodItems({
      includeUnavailable: true,
    });
    setFoods(result);
  }, []);

  useEffect(() => {
    refreshOrders();
    refreshFoods();
    const interval = setInterval(refreshOrders, 15000);
    return () => clearInterval(interval);
  }, [refreshOrders, refreshFoods]);

  const act = async (order: Order, fn: () => Promise<Order>, success: string) => {
    setBusyId(order.id);
    try {
      const updated = await fn();
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      toast.success(success);
    } catch (err: any) {
      toast.error(err?.message || "Action failed. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const setStatus = (order: Order, status: OrderStatus, deliveryCode?: string) =>
    act(
      order,
      () => advanceOrderStatus(order.id, status, { deliveryCode }),
      `Order ${statusLabel(status).toLowerCase()}`
    );

  const handleAssignRider = (order: Order, auto: boolean) => {
    const input = riderInputs[order.id] ?? { name: "", phone: "" };
    return act(
      order,
      () =>
        assignRider(order.id, {
          name: auto ? undefined : input.name.trim() || undefined,
          phone: auto ? undefined : input.phone.trim() || undefined,
        }),
      "Rider assigned 🛵"
    );
  };

  const handleAddFood = async () => {
    const price = Number(foodForm.price);
    if (!foodForm.name.trim() || !price || price <= 0) {
      toast.error("Please enter a food name and a valid price.");
      return;
    }
    setAddingFood(true);
    try {
      const food = await addFood({
        name: foodForm.name.trim(),
        price,
        category: foodForm.category,
        kitchenName:
          foodForm.kitchenName.trim() || user?.name || "My Kitchen",
        description: foodForm.description.trim() || undefined,
        image: foodForm.image.trim() || "🍽️",
        prepTimeMins: Number(foodForm.prepTimeMins) || 20,
      });
      setFoods((prev) => [food, ...prev.filter((f) => f.id !== food.id)]);
      setFoodForm((prev) => ({
        name: "",
        price: "",
        category: "Biryani",
        kitchenName: prev.kitchenName,
        description: "",
        image: "🍽️",
        prepTimeMins: "20",
      }));
      toast.success(`Added ${food.name} to the menu 🍽️`);
    } catch (err: any) {
      toast.error(err?.message || "Could not add food");
    } finally {
      setAddingFood(false);
    }
  };

  const toggleAvailability = async (food: FoodItem) => {
    const next = !isFoodAvailable(food);
    setFoods((prev) =>
      prev.map((f) => (f.id === food.id ? { ...f, isAvailable: next } : f))
    );
    try {
      await setFoodAvailability(food.id, next);
      toast.success(`${food.name} is now ${next ? "available" : "unavailable"}`);
    } catch (err: any) {
      setFoods((prev) =>
        prev.map((f) => (f.id === food.id ? { ...f, isAvailable: !next } : f))
      );
      toast.error(err?.message || "Could not update availability");
    }
  };

  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled", "rejected"].includes(o.status)
  );
  const pastOrders = orders.filter((o) =>
    ["delivered", "cancelled", "rejected"].includes(o.status)
  );
  const notLoggedIn =
    !fromApi && error && /unauthor|login|token|401/i.test(error);

  const renderOrder = (order: Order) => {
    const busy = busyId === order.id;
    const rider = riderInputs[order.id] ?? { name: "", phone: "" };
    return (
      <li
        key={order.id}
        className="rounded-2xl border border-default-200 bg-content1 p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold">
              Order #{order.id.slice(-6).toUpperCase()}
              {order.isLocal ? " · offline" : ""}
            </p>
            <p className="text-xs text-default-500">
              {new Date(order.placedAt).toLocaleString([], {
                day: "numeric",
                month: "short",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <StatusChip status={order.status} />
            <PaymentBadge order={order} />
          </div>
        </div>

        <ul className="mt-3 space-y-1 text-sm">
          {order.items.map((item) => (
            <li key={item.foodId} className="flex justify-between gap-2">
              <span className="min-w-0 truncate text-default-700">
                {item.image ? `${item.image} ` : ""}
                {item.name} × {item.qty}
              </span>
              <span className="shrink-0">{formatPrice(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 space-y-0.5 border-t border-default-200 pt-2 text-sm text-default-600">
          <p>📍 {order.deliveryAddress}</p>
          {order.phone && (
            <p>
              📞{" "}
              <a className="text-primary" href={`tel:${order.phone}`}>
                {order.phone}
              </a>
            </p>
          )}
          {order.deliveryInstructions && <p>📝 {order.deliveryInstructions}</p>}
          {order.rider && <p>🛵 Rider: {order.rider.name}</p>}
          <p className="flex justify-between pt-1 font-bold text-foreground">
            <span>
              Total{order.discount > 0 ? ` (discount −${formatPrice(order.discount)})` : ""}
              {order.tip > 0 ? ` · tip ${formatPrice(order.tip)}` : ""}
            </span>
            <span>{formatPrice(order.total)}</span>
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-default-200 pt-3">
          {order.status === "placed" && (
            <>
              <button className={btnPrimary} disabled={busy} onClick={() => setStatus(order, "confirmed")}>
                ✅ Accept
              </button>
              <button className={btnDanger} disabled={busy} onClick={() => setStatus(order, "rejected")}>
                Reject
              </button>
            </>
          )}
          {order.status === "confirmed" && (
            <button className={btnPrimary} disabled={busy} onClick={() => setStatus(order, "preparing")}>
              👨‍🍳 Start preparing
            </button>
          )}
          {order.status === "preparing" && (
            <button className={btnPrimary} disabled={busy} onClick={() => setStatus(order, "ready_for_pickup")}>
              🛍️ Mark ready
            </button>
          )}
          {order.status === "ready_for_pickup" && (
            <>
              <input
                className="w-32 rounded-full border border-default-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
                placeholder="Rider name"
                value={rider.name}
                onChange={(e) =>
                  setRiderInputs((p) => ({ ...p, [order.id]: { ...rider, name: e.target.value } }))
                }
              />
              <input
                className="w-32 rounded-full border border-default-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
                inputMode="tel"
                placeholder="Rider phone"
                value={rider.phone}
                onChange={(e) =>
                  setRiderInputs((p) => ({ ...p, [order.id]: { ...rider, phone: e.target.value } }))
                }
              />
              <button className={btnOutline} disabled={busy} onClick={() => handleAssignRider(order, false)}>
                Assign rider
              </button>
              <button className={btnOutline} disabled={busy} onClick={() => handleAssignRider(order, true)}>
                Auto-assign
              </button>
              <button className={btnPrimary} disabled={busy} onClick={() => setStatus(order, "picked_up")}>
                🛵 Mark picked up
              </button>
            </>
          )}
          {order.status === "picked_up" && (
            <button className={btnPrimary} disabled={busy} onClick={() => setStatus(order, "on_the_way")}>
              📍 On the way
            </button>
          )}
          {order.status === "on_the_way" && (
            <>
              <input
                aria-label="Delivery code from customer"
                className="w-28 rounded-full border border-default-300 bg-transparent px-3 py-2 text-center text-sm font-bold tracking-widest outline-none focus:border-primary"
                inputMode="numeric"
                maxLength={4}
                placeholder="OTP"
                value={otpInputs[order.id] ?? ""}
                onChange={(e) =>
                  setOtpInputs((p) => ({ ...p, [order.id]: e.target.value.replace(/\D/g, "") }))
                }
              />
              <button
                className={btnPrimary}
                disabled={busy || (otpInputs[order.id] ?? "").length !== 4}
                onClick={() => setStatus(order, "delivered", otpInputs[order.id])}
              >
                🎉 Deliver with OTP
              </button>
            </>
          )}
          <Link
            className="ml-auto text-sm font-medium text-primary"
            href={`/marketplace/track/${order.id}`}
          >
            Track →
          </Link>
        </div>
      </li>
    );
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-6 pb-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <Link
            className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-default-600 hover:text-primary"
            href="/marketplace"
          >
            <FaArrowLeft /> Marketplace
          </Link>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <FaStore className="text-primary" /> Seller Dashboard
          </h1>
          <p className="text-sm text-default-500">
            Incoming orders update every 15 seconds 🔔
          </p>
        </div>
        <CartBadge />
      </div>

      {!fromApi && !loading && (
        <p className="mb-4 rounded-2xl bg-warning/10 px-4 py-3 text-sm text-warning-700 dark:text-warning">
          {notLoggedIn
            ? "You need to be logged in as a seller to see live orders. Showing orders saved on this device meanwhile."
            : "Seller server unreachable — showing orders saved on this device (offline mode). Actions still work locally."}
        </p>
      )}

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-bold">
          Incoming orders{" "}
          <span className="text-sm font-medium text-default-500">
            ({activeOrders.length} active)
          </span>
        </h2>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-default-100" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-default-300 p-10 text-center text-default-500">
            <p className="text-4xl">🧾</p>
            <p className="mt-2 font-medium">No orders yet</p>
            <p className="text-sm">
              New customer orders will appear here automatically.
            </p>
          </div>
        ) : (
          <>
            {activeOrders.length > 0 ? (
              <ul className="space-y-3">{activeOrders.map(renderOrder)}</ul>
            ) : (
              <p className="rounded-2xl bg-success/10 px-4 py-3 text-sm text-success">
                🎉 All caught up — no active orders.
              </p>
            )}
            {pastOrders.length > 0 && (
              <>
                <h3 className="mb-3 mt-6 font-bold text-default-600">
                  Past orders
                </h3>
                <ul className="space-y-3 opacity-80">{pastOrders.map(renderOrder)}</ul>
              </>
            )}
          </>
        )}
      </section>

      <section className="mb-8 rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <FaPlus className="text-primary" /> Add food
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            className={inputCls}
            placeholder="Food name *"
            value={foodForm.name}
            onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
          />
          <input
            className={inputCls}
            inputMode="numeric"
            placeholder="Price (৳) *"
            type="number"
            value={foodForm.price}
            onChange={(e) => setFoodForm({ ...foodForm, price: e.target.value })}
          />
          <select
            aria-label="Category"
            className={inputCls}
            value={foodForm.category}
            onChange={(e) => setFoodForm({ ...foodForm, category: e.target.value })}
          >
            {CATEGORIES.filter((c) => c !== "All").map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            className={inputCls}
            placeholder="Kitchen name (defaults to your name)"
            value={foodForm.kitchenName}
            onChange={(e) =>
              setFoodForm({ ...foodForm, kitchenName: e.target.value })
            }
          />
          <div className="flex gap-2">
            <input
              aria-label="Emoji"
              className={`${inputCls} w-20 text-center text-lg`}
              maxLength={4}
              placeholder="🍽️"
              value={foodForm.image}
              onChange={(e) => setFoodForm({ ...foodForm, image: e.target.value })}
            />
            <input
              className={inputCls}
              inputMode="numeric"
              placeholder="Prep time (min)"
              type="number"
              value={foodForm.prepTimeMins}
              onChange={(e) => setFoodForm({ ...foodForm, prepTimeMins: e.target.value })}
            />
          </div>
          <input
            className={`${inputCls} sm:col-span-2`}
            placeholder="Description"
            value={foodForm.description}
            onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })}
          />
        </div>
        <button
          className={`${btnPrimary} mt-3 w-full py-3 sm:w-auto sm:px-8`}
          disabled={addingFood}
          onClick={handleAddFood}
        >
          {addingFood ? "Adding…" : "Add to menu"}
        </button>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Menu &amp; availability</h2>
        {foods.length === 0 ? (
          <p className="text-sm text-default-500">No foods on the menu yet.</p>
        ) : (
          <ul className="space-y-2">
            {foods.map((food) => {
              const available = isFoodAvailable(food);
              return (
                <li
                  key={food.id}
                  className="flex items-center gap-3 rounded-2xl border border-default-200 bg-content1 p-3 shadow-sm"
                >
                  <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-default-100 text-2xl">
                    {food.image.startsWith("http") ? "🍽️" : food.image}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{food.name}</p>
                    <p className="truncate text-xs text-default-500">
                      {formatPrice(food.price)} · {food.category} · {food.kitchenName}
                      {food.stock != null ? ` · stock ${food.stock}` : ""}
                    </p>
                  </div>
                  <span
                    className={`hidden shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline-block ${
                      available
                        ? "bg-success/10 text-success"
                        : "bg-danger/10 text-danger"
                    }`}
                  >
                    {available ? "Available" : "Unavailable"}
                  </span>
                  <button
                    aria-label={`Toggle availability for ${food.name}`}
                    aria-pressed={available}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      available ? "bg-success" : "bg-default-300"
                    }`}
                    onClick={() => toggleAvailability(food)}
                  >
                    <span
                      className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                        available ? "left-[1.375rem]" : "left-0.5"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
