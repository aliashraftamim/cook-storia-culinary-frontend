"use client";

import { FaClock, FaMinus, FaPlus, FaStar } from "react-icons/fa";

import { MAX_QTY, formatPrice, isFoodAvailable } from "@/src/lib/marketplace";
import type { FoodItem } from "@/src/types/marketplace";

interface Props {
  food: FoodItem;
  qtyInCart: number;
  onAdd: (food: FoodItem) => void;
  onDecrement: (food: FoodItem) => void;
}

const GRADIENTS = [
  "from-amber-200 via-orange-200 to-rose-200 dark:from-amber-900 dark:via-orange-900 dark:to-rose-900",
  "from-rose-200 via-red-200 to-orange-200 dark:from-rose-900 dark:via-red-900 dark:to-orange-900",
  "from-emerald-200 via-green-200 to-teal-200 dark:from-emerald-900 dark:via-green-900 dark:to-teal-900",
  "from-sky-200 via-blue-200 to-indigo-200 dark:from-sky-900 dark:via-blue-900 dark:to-indigo-900",
  "from-violet-200 via-purple-200 to-fuchsia-200 dark:from-violet-900 dark:via-purple-900 dark:to-fuchsia-900",
];

export default function FoodCard({ food, qtyInCart, onAdd, onDecrement }: Props) {
  const gradient =
    GRADIENTS[
      food.id.split("").reduce((sum, c) => sum + c.charCodeAt(0), 0) %
        GRADIENTS.length
    ];
  const isEmoji = !food.image.startsWith("http");
  const available = isFoodAvailable(food);
  const bestseller = food.tags.includes("bestseller") || food.rating >= 4.8;
  const discount =
    food.discountPercent ??
    (food.originalPrice && food.originalPrice > food.price
      ? Math.round(((food.originalPrice - food.price) / food.originalPrice) * 100)
      : undefined);
  const lowStock = available && food.stock != null && food.stock <= 5;
  const atStockLimit =
    qtyInCart >= MAX_QTY || (food.stock != null && qtyInCart >= food.stock);

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-2xl border border-default-200 bg-content1 shadow-sm transition hover:shadow-md ${
        available ? "" : "opacity-70"
      }`}
    >
      <div
        className={`relative flex aspect-[16/10] max-h-44 items-center justify-center bg-gradient-to-br ${gradient} text-7xl`}
      >
        {isEmoji ? (
          <span aria-hidden className={available ? "" : "grayscale"}>
            {food.image}
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt={food.name}
            className={`h-full w-full object-cover ${available ? "" : "grayscale"}`}
            src={food.image}
          />
        )}
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {bestseller && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white shadow">
              ⭐ Bestseller
            </span>
          )}
          {discount ? (
            <span className="rounded-full bg-danger px-2 py-0.5 text-[11px] font-bold text-white shadow">
              {discount}% OFF
            </span>
          ) : null}
        </div>
        {!available && (
          <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-bold text-white">
            Unavailable
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 min-w-0 font-semibold leading-tight">{food.name}</h3>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
            <FaStar className="h-3 w-3" /> {food.rating.toFixed(1)}
            {food.ratingCount != null && (
              <span className="font-normal opacity-80">({food.ratingCount})</span>
            )}
          </span>
        </div>
        <p className="truncate text-xs text-default-500">🏠 {food.kitchenName}</p>
        <p className="line-clamp-2 flex-1 text-sm text-default-600">
          {food.description}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-default-500">
          <span className="flex items-center gap-1">
            <FaClock className="h-3 w-3" /> {food.prepTimeMins} min
          </span>
          {food.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-full bg-default-100 px-2 py-0.5">
              {tag}
            </span>
          ))}
          {lowStock && (
            <span className="font-semibold text-danger">
              Only {food.stock} left!
            </span>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-lg font-bold">
            {formatPrice(food.price)}
            {food.originalPrice && food.originalPrice > food.price && (
              <span className="ml-1.5 text-sm font-normal text-default-400 line-through">
                {formatPrice(food.originalPrice)}
              </span>
            )}
          </span>
          {!available ? (
            <span className="rounded-full bg-default-100 px-4 py-1.5 text-sm font-semibold text-default-400">
              Unavailable
            </span>
          ) : qtyInCart === 0 ? (
            <button
              className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
              onClick={() => onAdd(food)}
            >
              Add +
            </button>
          ) : (
            <div className="flex items-center gap-1 rounded-full bg-primary px-1.5 py-1 text-white shadow-sm transition-all">
              <button
                aria-label="Remove one"
                className="rounded-full p-1.5 transition hover:bg-white/20 active:scale-90"
                onClick={() => onDecrement(food)}
              >
                <FaMinus className="h-3 w-3" />
              </button>
              <span className="min-w-[1.25rem] text-center text-sm font-bold">
                {qtyInCart}
              </span>
              <button
                aria-label="Add one more"
                className="rounded-full p-1.5 transition hover:bg-white/20 active:scale-90 disabled:opacity-40"
                disabled={atStockLimit}
                onClick={() => onAdd(food)}
              >
                <FaPlus className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
