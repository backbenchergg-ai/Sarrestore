import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { toDTO } from "@/lib/types";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

const HERO_IMAGE =
  "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/0bab8afc3e01.jpg";

const MARQUEE_ITEMS = [
  "Handwoven in India",
  "Free shipping over ₹2,999",
  "7-day easy returns",
  "Cash on delivery available",
  "New: Festive Edit 2026",
  "Certified pure silk",
];

const USPS = [
  {
    title: "Authentic Handloom",
    text: "Every saree is sourced directly from weaver clusters in Kanchipuram, Varanasi and Bhagalpur.",
    icon: "M12 3l2 5h5l-4 4 1.5 5L12 14l-4.5 3L9 12 5 8h5l2-5Z",
  },
  {
    title: "Free Shipping",
    text: "Complimentary insured shipping across India on all orders above ₹2,999.",
    icon: "M3 7h11v8H3zM14 10h4l3 3v2h-7zM7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm9 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z",
  },
  {
    title: "7-Day Easy Returns",
    text: "Changed your mind about the drape? Return unworn sarees within 7 days, no questions asked.",
    icon: "M4 10a8 8 0 0 1 14-4M20 14a8 8 0 0 1-14 4M18 3v3h-3M6 21v-3h3",
  },
  {
    title: "Secure Checkout",
    text: "Encrypted sign-in and payments. Your session and data stay private, always.",
    icon: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Zm-2 8l2 2 4-4",
  },
];

export default async function HomePage() {
  const rows = await prisma.product.findMany({ orderBy: { createdAt: "asc" } });
  const products = rows.map(toDTO);
  const newArrivals = products.filter((p) => p.isNew);
  const popular = [...products]
    .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    .slice(0, 4);
  const categories = [...new Set(products.map((p) => p.category))].map((c) => ({
    name: c,
    image: products.find((p) => p.category === c)!.imageUrl,
    count: products.filter((p) => p.category === c).length,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {/* Hero */}
      <section className="fade-up relative mt-4 overflow-hidden rounded-3xl border border-line">
        <img
          src={`/api/img?url=${encodeURIComponent(HERO_IMAGE)}`}
          alt="Model wearing a handwoven golden silk saree"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="relative flex min-h-[480px] flex-col justify-center gap-5 px-6 py-16 sm:px-12 md:max-w-2xl">
          <span className="w-fit rounded-full border border-cyan-300/40 bg-cyan-400/10 px-4 py-1.5 text-xs font-medium tracking-wide text-cyan-200">
            Festive Edit 2026 · Just Landed
          </span>
          <h1 className="font-display text-4xl leading-tight text-white sm:text-5xl md:text-6xl">
            The New Silk Collection
            <span className="text-gradient-hero block">Has Arrived</span>
          </h1>
          <p className="max-w-xl text-base leading-7 text-[#d4d4d8] sm:text-lg">
            Handwoven Kanjivaram, Banarasi and organza sarees — five centuries
            of craft, draped for the night ahead. Explore the festive edit
            before it sells out.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="btn-neon rounded-full px-7 py-3 text-sm font-semibold text-white transition"
            >
              Shop New Arrivals
            </Link>
            <Link
              href="/products?category=Kanjivaram"
              className="btn-hero-ghost rounded-full px-7 py-3 text-sm font-medium text-white transition"
            >
              Explore Kanjivaram
            </Link>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-panel py-3">
        <div className="flex w-max animate-marquee gap-0">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${copy}-${item}`}
                  className="flex items-center gap-6 whitespace-nowrap px-6 text-sm tracking-wide text-soft"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* USPs */}
      <section className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {USPS.map((u) => (
          <div key={u.title} className="glass rounded-2xl p-5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-accent">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d={u.icon} />
              </svg>
            </span>
            <h3 className="mt-4 font-medium text-heading">{u.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{u.text}</p>
          </div>
        ))}
      </section>

      {/* New arrivals */}
      <section className="mt-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-2">Fresh from the loom</p>
            <h2 className="font-display mt-2 text-3xl text-heading">New Arrivals</h2>
          </div>
          <Link href="/products" className="shrink-0 text-sm text-muted transition hover:text-heading">
            View all →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mt-16" id="categories">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Find your weave</p>
        <h2 className="font-display mt-2 text-3xl text-heading">Shop by Category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.name}
              href={`/products?category=${encodeURIComponent(c.name)}`}
              className="glass group relative overflow-hidden rounded-2xl"
            >
              <div className="relative aspect-[4/3]">
                <img
                  src={`/api/img?url=${encodeURIComponent(c.image)}`}
                  alt={c.name}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <p className="font-medium text-white">{c.name}</p>
                  <p className="text-xs text-[#d4d4d8]">{c.count} styles</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Most popular */}
      <section className="mt-16 pb-16">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-goldtext">Loved by our customers</p>
        <h2 className="font-display mt-2 text-3xl text-heading">Most Popular</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {popular.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
