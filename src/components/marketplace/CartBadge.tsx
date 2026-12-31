"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FaShoppingCart } from "react-icons/fa";

import { CART_CHANGED_EVENT, cartCountOf, loadCart } from "@/src/lib/marketplace";

/** Cart icon + live count badge; reactive via custom event + storage. */
export default function CartBadge({ className = "" }: { className?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(cartCountOf(loadCart()));
    sync();
    window.addEventListener(CART_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <Link
      aria-label={`Cart, ${count} items`}
      className={`relative flex items-center gap-2 rounded-full border border-default-300 bg-content1 px-4 py-2 text-sm font-medium hover:border-primary ${className}`}
      href="/marketplace/cart"
    >
      <FaShoppingCart />
      <span className="hidden sm:inline">Cart</span>
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
