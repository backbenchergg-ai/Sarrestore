import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const rows = await prisma.comment.findMany({
    where: { productId: id },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } },
  });

  return NextResponse.json({
    comments: rows.map((c) => ({
      id: c.id,
      text: c.text,
      userName: c.user.name,
      createdAt: c.createdAt.toISOString(),
    })),
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to post a comment" },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const text = String(body?.text ?? "").trim();
  if (!text) {
    return NextResponse.json(
      { error: "Comment cannot be empty" },
      { status: 400 }
    );
  }
  if (text.length > 500) {
    return NextResponse.json(
      { error: "Comment must be 500 characters or fewer" },
      { status: 400 }
    );
  }

  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const created = await prisma.comment.create({
    data: { text, userId: user.id, productId: id },
    include: { user: { select: { name: true } } },
  });

  return NextResponse.json({
    comment: {
      id: created.id,
      text: created.text,
      userName: created.user.name,
      createdAt: created.createdAt.toISOString(),
    },
  });
}
