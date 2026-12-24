export interface CartItem {
  id: string;
  qty: number;
}

const KEY = "sarre_cart";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (i) =>
          i &&
          typeof i.id === "string" &&
          Number.isInteger(i.qty) &&
          i.qty > 0
      )
      .map((i: CartItem) => ({ id: i.id, qty: Math.min(i.qty, 9) }));
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-changed"));
}

export function addToCart(id: string, qty = 1) {
  const items = readCart();
  const found = items.find((i) => i.id === id);
  if (found) {
    found.qty = Math.min(found.qty + qty, 9);
    writeCart(items);
  } else {
    writeCart([...items, { id, qty: Math.min(qty, 9) }]);
  }
}

export function setQty(id: string, qty: number) {
  let items = readCart();
  if (qty <= 0) {
    items = items.filter((i) => i.id !== id);
  } else {
    const found = items.find((i) => i.id === id);
    if (found) found.qty = Math.min(qty, 9);
  }
  writeCart(items);
}

export function removeFromCart(id: string) {
  writeCart(readCart().filter((i) => i.id !== id));
}

export function clearCart() {
  writeCart([]);
}

export function cartCount(): number {
  return readCart().reduce((s, i) => s + i.qty, 0);
}
