import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { toDTO, type OrderDTO } from "@/lib/types";
import { inr, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ placed?: string }>;
}) {
  const { placed } = await searchParams;
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/orders");

  const rows = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: true } } },
  });

  const orders: OrderDTO[] = rows.map((o) => ({
    id: o.id,
    total: o.total,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((i) => ({
      id: i.id,
      qty: i.qty,
      price: i.price,
      product: toDTO(i.product),
    })),
  }));

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="fade-up">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          Your purchases
        </p>
        <h1 className="font-display mt-2 text-4xl text-heading">Order History</h1>
      </div>

      {placed === "1" && (
        <div className="glass mt-6 rounded-2xl border-emerald-400/30 bg-emerald-400/10 p-5 text-sm text-pos">
          Order placed successfully. Thank you for shopping with SARRE — we
          will email your tracking details shortly.
        </div>
      )}

      {orders.length === 0 ? (
        <div className="glass mt-8 rounded-3xl p-12 text-center">
          <p className="text-lg text-heading">No orders yet</p>
          <p className="mt-2 text-sm text-muted">
            Your placed orders will appear here.
          </p>
          <a
            href="/products"
            className="btn-neon mt-6 inline-block rounded-full px-7 py-3 text-sm font-semibold text-white"
          >
            Start Shopping
          </a>
        </div>
      ) : (
        <ul className="mt-8 space-y-6">
          {orders.map((o) => (
            <li key={o.id} className="glass rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="text-sm font-medium text-heading">
                    Order #{o.id.slice(-8).toUpperCase()}
                  </p>
                  <p className="mt-1 text-xs text-faint">
                    Placed on {formatDate(o.createdAt)}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-pos">
                  {o.status}
                </span>
              </div>

              <ul className="mt-4 space-y-4">
                {o.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4">
                    <a
                      href={`/products/${item.product.id}`}
                      className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-veil"
                    >
                      <img
                        src={`/api/img?url=${encodeURIComponent(item.product.imageUrl)}`}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    </a>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm text-fg">
                        {item.product.name}
                      </p>
                      <p className="mt-1 text-xs text-faint">
                        Qty {item.qty} × {inr(item.price)}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-fg">
                      {inr(item.qty * item.price)}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                <span className="text-sm text-muted">Order total</span>
                <span className="text-lg font-semibold text-heading">{inr(o.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
