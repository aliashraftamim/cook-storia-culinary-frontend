"use client";

import { formatPrice } from "@/src/lib/marketplace";

interface Props {
  subtotal: number;
  tipPercent: number;
  customTip: number | null;
  onChange: (tipPercent: number, customTip: number | null) => void;
}

const OPTIONS = [0, 5, 10, 15];

/** Rider tip picker: percentage of subtotal, or a custom ৳ amount. */
export default function TipSelector({
  subtotal,
  tipPercent,
  customTip,
  onChange,
}: Props) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">
        Tip your rider 🛵{" "}
        <span className="font-normal text-default-500">
          (100% goes to the rider)
        </span>
      </p>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map((pct) => {
          const active = customTip == null && tipPercent === pct;
          return (
            <button
              key={pct}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                active
                  ? "border-primary bg-primary text-white"
                  : "border-default-300 hover:border-primary"
              }`}
              onClick={() => onChange(pct, null)}
            >
              {pct === 0
                ? "No tip"
                : `${pct}% (${formatPrice((subtotal * pct) / 100)})`}
            </button>
          );
        })}
        <div
          className={`flex items-center rounded-full border px-3 py-1.5 text-sm ${
            customTip != null ? "border-primary" : "border-default-300"
          }`}
        >
          <span className="mr-1 text-default-500">৳</span>
          <input
            aria-label="Custom tip amount"
            className="w-16 bg-transparent outline-none"
            inputMode="numeric"
            min={0}
            placeholder="Custom"
            type="number"
            value={customTip ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              onChange(tipPercent, value === "" ? null : Number(value));
            }}
          />
        </div>
      </div>
    </div>
  );
}
