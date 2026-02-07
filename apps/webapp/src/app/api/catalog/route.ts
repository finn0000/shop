import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    select: {
      slug: true,
      title: true,
      description: true,
      basePrice: true,
      imageUrl: true,
      variants: {
        select: {
          size: true,
          priceDelta: true,
          stock: { select: { onHand: true } },
        },
      },
    },
  });

  const items = products.map((p) => {
    const prices = p.variants.map((v) => p.basePrice + v.priceDelta);
    const priceFrom = prices.length ? Math.min(...prices) : p.basePrice;
    const inStock = p.variants.some((v) => (v.stock?.onHand ?? 0) > 0);

    return {
      slug: p.slug,
      title: p.title,
      description: p.description ?? "",
      imageUrl: p.imageUrl ?? "",
      priceFrom,
      inStock,
    };
  });

  return NextResponse.json({ items });
}
