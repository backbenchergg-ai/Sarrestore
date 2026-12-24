import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { inr, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getSessionUser();
  if (!admin) redirect("/login?next=/admin");
  if (admin.role !== "ADMIN") notFound();

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      total: true,
      status: true,
      createdAt: true,
      userId: true,
      user: { select: { name: true, email: true, mobile: true } },
      items: { select: { qty: true } },
    },
  });

  const spent = new Map<string, number>();
  const orderCount = new Map<string, number>();
  for (const o of orders) {
    spent.set(o.userId, (spent.get(o.userId) ?? 0) + o.total);
    orderCount.set(o.userId, (orderCount.get(o.userId) ?? 0) + 1);
  }
  const revenue = orders.reduce((s, o) => s + o.total, 0);

  const stats = [
    { label: "Customers", value: String(users.length) },
    { label: "Orders", value: String(orders.length) },
    { label: "Revenue", value: inr(revenue) },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="fade-up">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          Admin
        </p>
        <h1 className="font-display mt-2 text-4xl text-heading">User Details</h1>
        <p className="mt-2 text-sm text-muted">
          Registered customers, their mobile numbers and purchase activity.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">
              {s.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-heading">{s.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-medium text-heading">Customers</h2>
      <div className="glass mt-4 overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-faint">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Mobile</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 text-right font-medium">Orders</th>
              <th className="px-4 py-3 text-right font-medium">Spent</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium text-fg">{u.name}</td>
                <td className="px-4 py-3 text-soft">{u.email}</td>
                <td className="px-4 py-3 text-soft">{u.mobile ?? "—"}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      u.role === "ADMIN"
                        ? "bg-violet-500/15 text-accent"
                        : "bg-emerald-500/15 text-pos"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-faint">{formatDate(u.createdAt.toISOString())}</td>
                <td className="px-4 py-3 text-right text-fg">{orderCount.get(u.id) ?? 0}</td>
                <td className="px-4 py-3 text-right font-medium text-fg">
                  {inr(spent.get(u.id) ?? 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-lg font-medium text-heading">Orders</h2>
      {orders.length === 0 ? (
        <div className="glass mt-4 rounded-2xl p-8 text-center text-sm text-muted">
          No orders yet.
        </div>
      ) : (
        <div className="glass mt-4 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-faint">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Mobile</th>
                <th className="px-4 py-3 text-right font-medium">Items</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Placed on</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium text-fg">
                    #{o.id.slice(-8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3 text-soft">{o.user.name}</td>
                  <td className="px-4 py-3 text-soft">{o.user.mobile ?? "—"}</td>
                  <td className="px-4 py-3 text-right text-fg">
                    {o.items.reduce((s, i) => s + i.qty, 0)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-fg">{inr(o.total)}</td>
                  <td className="px-4 py-3 text-faint">{formatDate(o.createdAt.toISOString())}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-pos">
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
