import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { toDTO } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: true } } },
  });

  return NextResponse.json({
    orders: orders.map((o) => ({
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
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to place an order" },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const items = Array.isArray(body?.items) ? body.items : [];
  if (items.length === 0) {
    return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  }
  if (items.length > 20) {
    return NextResponse.json(
      { error: "Too many items in one order" },
      { status: 400 }
    );
  }

  const parsed: { id: string; qty: number }[] = [];
  for (const item of items) {
    const id = String(item?.id ?? "");
    const qty = Number(item?.qty ?? 0);
    if (!id || !Number.isInteger(qty) || qty < 1 || qty > 9) {
      return NextResponse.json(
        { error: "Invalid item in cart" },
        { status: 400 }
      );
    }
    parsed.push({ id, qty });
  }

  const ids = [...new Set(parsed.map((i) => i.id))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
  });
  if (products.length !== ids.length) {
    return NextResponse.json(
      { error: "Some items are no longer available" },
      { status: 400 }
    );
  }

  const priceById = new Map(products.map((p) => [p.id, p.price]));
  const total = parsed.reduce(
    (s, i) => s + (priceById.get(i.id) ?? 0) * i.qty,
    0
  );

  const order = await prisma.order.create({
    data: {
      userId: user.id,
      total,
      status: "PLACED",
      items: {
        create: parsed.map((i) => ({
          productId: i.id,
          qty: i.qty,
          price: priceById.get(i.id) ?? 0,
        })),
      },
    },
  });

  return NextResponse.json({ id: order.id, total: order.total });
}
