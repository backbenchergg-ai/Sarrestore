import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toDTO } from "@/lib/types";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim();
  const category = sp.get("category")?.trim();

  const where = {
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { description: { contains: q } },
            { fabric: { contains: q } },
          ],
        }
      : {}),
    ...(category ? { category } : {}),
  };

  const rows = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { likes: true, comments: true } } },
  });

  return NextResponse.json({
    products: rows.map((r) => ({
      ...toDTO(r),
      likes: r._count.likes,
      comments: r._count.comments,
    })),
  });
}
