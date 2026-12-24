import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { toDTO } from "@/lib/types";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const query = q?.trim();

  const where = {
    ...(query
      ? {
          OR: [
            { name: { contains: query } },
            { description: { contains: query } },
            { fabric: { contains: query } },
          ],
        }
      : {}),
    ...(category ? { category } : {}),
  };

  const rows = await prisma.product.findMany({ where, orderBy: { createdAt: "asc" } });
  const products = rows.map(toDTO);
  const categories = (
    await prisma.product.findMany({
      select: { category: true },
      distinct: ["category"],
      orderBy: { category: "asc" },
    })
  ).map((r) => r.category);

  const chipHref = (c?: string) => {
    const sp = new URLSearchParams();
    if (query) sp.set("q", query);
    if (c) sp.set("category", c);
    const qs = sp.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="fade-up">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          The boutique
        </p>
        <h1 className="font-display mt-2 text-4xl text-heading">The Collection</h1>
        <p className="mt-2 text-sm text-muted">
          {products.length} handwoven {products.length === 1 ? "saree" : "sarees"}
          {category ? ` in ${category}` : ""}
          {query ? ` matching “${query}”` : ""}.
        </p>
      </div>

      <form action="/products" className="mt-6 flex max-w-xl gap-2">
        {category && <input type="hidden" name="category" value={category} />}
        <input
          type="search"
          name="q"
          defaultValue={query ?? ""}
          placeholder="Search sarees, fabrics, motifs..."
          className="glass w-full rounded-full px-5 py-3 text-sm text-fg placeholder-faint outline-none"
        />
        <button
          type="submit"
          className="btn-neon shrink-0 rounded-full px-6 py-3 text-sm font-semibold text-white transition"
        >
          Search
        </button>
      </form>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={chipHref()}
          className={`rounded-full px-4 py-2 text-sm transition ${
            !category
              ? "bg-violet-500/20 text-accent border border-violet-400/40"
              : "btn-ghost text-soft"
          }`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c}
            href={chipHref(c)}
            className={`rounded-full px-4 py-2 text-sm transition ${
              category === c
                ? "bg-violet-500/20 text-accent border border-violet-400/40"
                : "btn-ghost text-soft"
            }`}
          >
            {c}
          </Link>
        ))}
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div className="glass mt-8 rounded-2xl p-12 text-center">
          <p className="text-lg text-heading">No sarees found</p>
          <p className="mt-2 text-sm text-muted">
            Try a different search term or browse the full collection.
          </p>
          <Link
            href="/products"
            className="btn-neon mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold text-white"
          >
            Browse everything
          </Link>
        </div>
      )}
    </section>
  );
}
