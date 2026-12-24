import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-nav">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-bold tracking-[0.3em] text-heading">SARRE</p>
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
            Handwoven silk sarees from the looms of Kanchipuram, Varanasi and
            Bhagalpur — curated for the modern wardrobe.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-soft">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link className="transition hover:text-heading" href="/products">All sarees</Link></li>
            <li><Link className="transition hover:text-heading" href="/products?category=Kanjivaram">Kanjivaram</Link></li>
            <li><Link className="transition hover:text-heading" href="/products?category=Banarasi">Banarasi</Link></li>
            <li><Link className="transition hover:text-heading" href="/cart">Your cart</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-soft">Support</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>care@sarre.example.com</li>
            <li>Mon–Sat, 10am–7pm IST</li>
            <li>7-day easy returns</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-faint">
        © 2026 SARRE. All rights reserved.
      </div>
    </footer>
  );
}
