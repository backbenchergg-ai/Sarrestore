import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { toDTO } from "@/lib/types";
import { inr } from "@/lib/format";
import LikeButton from "@/components/LikeButton";
import ShareButton from "@/components/ShareButton";
import AddToCart from "@/components/AddToCart";
import CommentSection from "@/components/CommentSection";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await prisma.product.findUnique({
    where: { id },
    include: { _count: { select: { likes: true, comments: true } } },
  });
  if (!row) notFound();

  const p = { ...toDTO(row), likes: row._count.likes };
  const user = await getSessionUser();
  const liked = user
    ? !!(await prisma.like.findUnique({
        where: { userId_productId: { userId: user.id, productId: id } },
      }))
    : false;

  let relatedRows = await prisma.product.findMany({
    where: { category: p.category, id: { not: id } },
    take: 4,
  });
  if (relatedRows.length < 4) {
    const fill = await prisma.product.findMany({
      where: { id: { notIn: [id, ...relatedRows.map((r) => r.id)] } },
      take: 4 - relatedRows.length,
    });
    relatedRows = [...relatedRows, ...fill];
  }

  const off =
    p.oldPrice && p.oldPrice > p.price
      ? Math.round((1 - p.price / p.oldPrice) * 100)
      : 0;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-sm text-faint">
        <Link href="/" className="transition hover:text-soft">Home</Link>
        <span>/</span>
        <Link href="/products" className="transition hover:text-soft">Shop</Link>
        <span>/</span>
        <Link
          href={`/products?category=${encodeURIComponent(p.category)}`}
          className="transition hover:text-soft"
        >
          {p.category}
        </Link>
        <span>/</span>
        <span className="line-clamp-1 text-soft">{p.name}</span>
      </nav>

      <div className="fade-up grid gap-8 lg:grid-cols-2">
        {/* Image */}
        <div className="glass relative overflow-hidden rounded-3xl">
          <div className="relative aspect-[3/4]">
            <img
              src={`/api/img?url=${encodeURIComponent(p.imageUrl)}`}
              alt={p.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex gap-2">
              {p.isNew && (
                <span className="rounded-full bg-cyan-400/90 px-3 py-1 text-xs font-semibold text-black">
                  NEW
                </span>
              )}
              {off > 0 && (
                <span className="rounded-full bg-violet-500/90 px-3 py-1 text-xs font-semibold text-white">
                  -{off}% Festive Offer
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            {p.category}
          </p>
          <h1 className="font-display mt-2 text-3xl leading-snug text-heading sm:text-4xl">
            {p.name}
          </h1>

          <div className="mt-3 flex items-center gap-3 text-sm">
            <span className="text-goldtext">★ {p.rating.toFixed(1)}</span>
            <span className="text-faint">{p.reviews} reviews</span>
            <span className="text-faint">·</span>
            <span className="text-muted">{p.likes} likes</span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-heading">{inr(p.price)}</span>
            {p.oldPrice && p.oldPrice > p.price && (
              <>
                <span className="text-lg text-faint line-through">{inr(p.oldPrice)}</span>
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm text-pos">
                  You save {inr(p.oldPrice - p.price)}
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm leading-7 text-soft">{p.description}</p>

          <div className="glass mt-6 rounded-2xl p-5 text-sm">
            <div className="flex justify-between gap-4 py-1.5">
              <span className="text-faint">Fabric</span>
              <span className="text-right text-fg">{p.fabric}</span>
            </div>
            <div className="flex justify-between gap-4 py-1.5">
              <span className="text-faint">Care</span>
              <span className="text-right text-fg">Dry clean only · Store folded in muslin</span>
            </div>
            <div className="flex justify-between gap-4 py-1.5">
              <span className="text-faint">Shipping</span>
              <span className="text-right text-fg">
                Free over ₹2,999 · Delivered in 3–6 days
              </span>
            </div>
          </div>

          <AddToCart productId={p.id} />

          <div className="mt-4 flex gap-3">
            <LikeButton productId={p.id} initialLiked={liked} initialLikes={p.likes} />
            <ShareButton title={p.name} />
          </div>

          <CommentSection productId={p.id} />
        </div>
      </div>

      {relatedRows.length > 0 && (
        <div className="mt-16">
          <h2 className="font-display text-2xl text-heading">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {relatedRows.map((r) => (
              <ProductCard key={r.id} p={toDTO(r)} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
