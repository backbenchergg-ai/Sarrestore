"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/lib/cart";

export default function AddToCart({ productId }: { productId: string }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  function add() {
    addToCart(productId, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <div className="glass flex items-center rounded-full">
        <button
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="px-4 py-3 text-lg text-soft transition hover:text-heading"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="w-8 text-center text-sm font-medium text-heading">{qty}</span>
        <button
          onClick={() => setQty((q) => Math.min(9, q + 1))}
          className="px-4 py-3 text-lg text-soft transition hover:text-heading"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      <button
        onClick={add}
        className="btn-neon rounded-full px-8 py-3 text-sm font-semibold text-white transition"
      >
        Add to Cart
      </button>

      <Link
        href="/cart"
        className="btn-ghost rounded-full px-6 py-3 text-sm text-fg transition"
      >
        View Cart
      </Link>

      {added && (
        <span className="text-sm text-pos" role="status">
          Added to your cart ✓
        </span>
      )}
    </div>
  );
}
