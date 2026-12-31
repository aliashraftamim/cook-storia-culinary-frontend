"use client";

import { FaClock, FaMinus, FaPlus, FaStar } from "react-icons/fa";

import { formatPrice } from "@/src/lib/marketplace";
import type { FoodItem } from "@/src/types/marketplace";

interface Props {
  food: FoodItem;
  qtyInCart: number;
  onAdd: (food: FoodItem) => void;
  onDecrement: (food: FoodItem) => void;
}

const GRADIENTS = [
  "from-amber-100 to-orange-200",
  "from-rose-100 to-red-200",
  "from-emerald-100 to-green-200",
  "from-sky-100 to-blue-200",
  "from-violet-100 to-purple-200",
];

export default function FoodCard({ food, qtyInCart, onAdd, onDecrement }: Props) {
  const gradient =
    GRADIENTS[
      food.id.split("").reduce((sum, c) => sum + c.charCodeAt(0), 0) %
        GRADIENTS.length
    ];
  const isEmoji = !food.image.startsWith("http");

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-default-200 bg-content1 shadow-sm transition hover:shadow-md">
      <div
        className={`flex h-32 items-center justify-center bg-gradient-to-br ${gradient} text-6xl`}
      >
        {isEmoji ? (
          <span aria-hidden>{food.image}</span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={food.name} className="h-full w-full object-cover" src={food.image} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight">{food.name}</h3>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
            <FaStar className="h-3 w-3" /> {food.rating.toFixed(1)}
          </span>
        </div>
        <p className="text-xs text-default-500">{food.kitchenName}</p>
        <p className="line-clamp-2 flex-1 text-sm text-default-600">
          {food.description}
        </p>
        <div className="mt-1 flex items-center gap-2 text-xs text-default-500">
          <span className="flex items-center gap-1">
            <FaClock className="h-3 w-3" /> {food.prepTimeMins} min
          </span>
          {food.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-full bg-default-100 px-2 py-0.5">
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold">{formatPrice(food.price)}</span>
          {qtyInCart === 0 ? (
            <button
              className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-white transition hover:opacity-90 active:scale-95"
              onClick={() => onAdd(food)}
            >
              Add +
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-full bg-primary px-2 py-1 text-white">
              <button
                aria-label="Remove one"
                className="rounded-full p-1 hover:bg-white/20"
                onClick={() => onDecrement(food)}
              >
                <FaMinus className="h-3 w-3" />
              </button>
              <span className="min-w-[1.25rem] text-center text-sm font-bold">
                {qtyInCart}
              </span>
              <button
                aria-label="Add one more"
                className="rounded-full p-1 hover:bg-white/20"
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
