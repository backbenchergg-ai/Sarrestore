"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  readCart,
  setQty,
  removeFromCart,
  clearCart,
  type CartItem,
} from "@/lib/cart";
import { inr } from "@/lib/format";
import type { ProductDTO } from "@/lib/types";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Record<string, ProductDTO>>({});
  const [ready, setReady] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    setItems(readCart());
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const map: Record<string, ProductDTO> = {};
        for (const p of d.products ?? []) map[p.id] = p;
        setProducts(map);
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);

  function refresh() {
    setItems(readCart());
  }

  const lines = items
    .map((i) => ({ ...i, product: products[i.id] }))
    .filter((l) => l.product);
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= 2999 ? 0 : 99;
  const total = subtotal + shipping;

  async function checkout() {
    if (placing) return;
    setPlacing(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.id, qty: i.qty })),
        }),
      });
      if (res.status === 401) {
        router.push("/login?next=/cart");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      clearCart();
      router.push("/orders?placed=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setPlacing(false);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="fade-up">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-2">
          Almost yours
        </p>
        <h1 className="font-display mt-2 text-4xl text-heading">Your Cart</h1>
      </div>

      {!ready ? (
        <p className="mt-10 text-sm text-faint">Loading your cart...</p>
      ) : lines.length === 0 ? (
        <div className="glass mt-8 rounded-3xl p-12 text-center">
          <p className="text-lg text-heading">Your cart is empty</p>
          <p className="mt-2 text-sm text-muted">
            Discover handwoven silks waiting to be draped.
          </p>
          <Link
            href="/products"
            className="btn-neon mt-6 inline-block rounded-full px-7 py-3 text-sm font-semibold text-white"
          >
            Shop the Collection
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <ul className="space-y-4">
            {lines.map((l) => (
              <li
                key={l.id}
                className="glass flex gap-4 rounded-2xl p-4"
              >
                <Link
                  href={`/products/${l.product.id}`}
                  className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-veil"
                >
                  <img
                    src={`/api/img?url=${encodeURIComponent(l.product.imageUrl)}`}
                    alt={l.product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
                          {l.product.category}
                        </p>
                        <Link
                          href={`/products/${l.product.id}`}
                          className="line-clamp-1 text-sm font-medium text-fg transition hover:text-heading"
                        >
                          {l.product.name}
                        </Link>
                      </div>
                      <button
                        onClick={() => {
                          removeFromCart(l.id);
                          refresh();
                        }}
                        className="shrink-0 text-xs text-faint transition hover:text-neg"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="glass flex items-center rounded-full">
                      <button
                        onClick={() => {
                          setQty(l.id, l.qty - 1);
                          refresh();
                        }}
                        className="px-3 py-2 text-soft transition hover:text-heading"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-sm text-heading">{l.qty}</span>
                      <button
                        onClick={() => {
                          setQty(l.id, l.qty + 1);
                          refresh();
                        }}
                        className="px-3 py-2 text-soft transition hover:text-heading"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-heading">
                      {inr(l.product.price * l.qty)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="glass h-fit rounded-2xl p-6">
            <h2 className="text-lg font-medium text-heading">Order Summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="text-fg">{inr(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className={shipping === 0 ? "text-pos" : "text-fg"}>
                  {shipping === 0 ? "Free" : inr(shipping)}
                </dd>
              </div>
              <div className="border-t border-line pt-3 flex justify-between text-base font-semibold">
                <dt className="text-heading">Total</dt>
                <dd className="text-heading">{inr(total)}</dd>
              </div>
            </dl>
            {subtotal > 0 && subtotal < 2999 && (
              <p className="mt-3 text-xs text-accent-2">
                Add {inr(2999 - subtotal)} more for free shipping.
              </p>
            )}
            <button
              onClick={checkout}
              disabled={placing}
              className="btn-neon mt-5 w-full rounded-full py-3 text-sm font-semibold text-white transition disabled:opacity-50"
            >
              {placing ? "Placing order..." : "Proceed to Checkout"}
            </button>
            {error && <p className="mt-3 text-sm text-neg">{error}</p>}
            <p className="mt-4 text-xs leading-5 text-faint">
              Secure checkout · 7-day returns · Prices include GST
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
