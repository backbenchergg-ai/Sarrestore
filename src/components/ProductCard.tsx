import Link from "next/link";
import type { ProductDTO } from "@/lib/types";
import { inr } from "@/lib/format";

export default function ProductCard({ p }: { p: ProductDTO }) {
  const off =
    p.oldPrice && p.oldPrice > p.price
      ? Math.round((1 - p.price / p.oldPrice) * 100)
      : 0;

  return (
    <Link
      href={`/products/${p.id}`}
      className="glass group block overflow-hidden rounded-2xl transition hover:border-violet-400/40 hover:shadow-[0_0_36px_rgba(139,92,246,0.22)]"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-veil">
        <img
          src={`/api/img?url=${encodeURIComponent(p.imageUrl)}`}
          alt={p.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          {p.isNew && (
            <span className="rounded-full bg-cyan-400/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-black">
              NEW
            </span>
          )}
          {off > 0 && (
            <span className="rounded-full bg-violet-500/90 px-2.5 py-1 text-[11px] font-semibold text-white">
              -{off}%
            </span>
          )}
        </div>
      </div>
      <div className="p-4">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
          {p.category}
        </p>
        <h3 className="mt-1 line-clamp-1 font-medium text-fg">{p.name}</h3>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold text-heading">{inr(p.price)}</span>
            {p.oldPrice && p.oldPrice > p.price && (
              <span className="text-sm text-faint line-through">{inr(p.oldPrice)}</span>
            )}
          </div>
          <span className="text-sm text-goldtext" title={`${p.reviews} reviews`}>
            ★ {p.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </Link>
  );
}
