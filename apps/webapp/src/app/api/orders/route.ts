import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validation";
import { calcDeliveryFee } from "@/lib/pricing";

export const dynamic = "force-dynamic";

type LineIn = {
  variantId: string;
  qty: number;
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const parsed = checkoutSchema.safeParse(body.checkout);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const lines = (body.lines as LineIn[]) ?? [];
  if (!Array.isArray(lines) || lines.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  // нормализуем qty и variantId
  const norm = lines
    .map((l) => ({
      variantId: String(l.variantId ?? "").trim(),
      qty: Math.max(1, Math.min(99, Math.floor(Number(l.qty) || 1))),
    }))
    .filter((l) => l.variantId.length > 0);

  if (norm.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  // агрегируем одинаковые variantId (на всякий)
  const qtyByVariant = new Map<string, number>();
  for (const l of norm) qtyByVariant.set(l.variantId, (qtyByVariant.get(l.variantId) ?? 0) + l.qty);

  const variantIds = [...qtyByVariant.keys()];

  // грузим варианты + продукт + остаток
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    select: {
      id: true,
      size: true,
      priceDelta: true,
      product: { select: { id: true, slug: true, title: true, basePrice: true, isActive: true } },
      stock: { select: { id: true, onHand: true } },
    },
  });

  if (variants.length !== variantIds.length) {
    return NextResponse.json({ error: "Some variants not found" }, { status: 400 });
  }

  // считаем и формируем items
  let subtotal = 0;

  const items = variants.map((v) => {
    if (!v.product.isActive) {
      throw new Error(`Inactive product: ${v.product.slug}`);
    }

    const qty = qtyByVariant.get(v.id) ?? 0;
    const onHand = v.stock?.onHand ?? 0;

    if (qty <= 0) throw new Error("Invalid qty");
    if (onHand < qty) {
      const msg = `Out of stock: ${v.product.title} (${v.size}), need ${qty}, have ${onHand}`;
      const err = new Error(msg);
      (err as any).status = 409;
      throw err;
    }

    const unitPrice = v.product.basePrice + v.priceDelta;
    subtotal += unitPrice * qty;

    return {
      variantId: v.id,
      titleSnap: `${v.product.title} (${v.size})`,
      unitPrice,
      qty,
    };
  });

  const deliveryFee = calcDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;

  const c = parsed.data;

  try {
    const created = await prisma.$transaction(async (tx) => {
      // 1) списываем остатки оптимистично (защита от гонок)
      for (const it of items) {
        const updated = await tx.stockItem.updateMany({
          where: {
            productVariantId: it.variantId,
            onHand: { gte: it.qty },
          },
          data: { onHand: { decrement: it.qty } },
        });

        if (updated.count !== 1) {
          const err = new Error("Stock conflict");
          (err as any).status = 409;
          throw err;
        }

        // (опционально) аудит движений остатков — если у тебя есть модель StockMovement
        // await tx.stockMovement.create({
        //   data: { productVariantId: it.variantId, delta: -it.qty, reason: "order_created" },
        // });
      }

      // 2) создаём заказ + позиции
      const order = await tx.order.create({
        data: {
          status: "new",
          customerName: c.customerName,
          customerPhone: c.customerPhone,

          recipientIsOther: c.recipientIsOther,
          recipientName: c.recipientName ?? "",
          recipientPhone: c.recipientPhone ?? "",

          comment: c.comment ?? "",

          addressStreet: c.address.street,
          addressHouse: c.address.house,
          addressBuilding: c.address.building ?? "",
          addressEntrance: c.address.entrance ?? "",
          addressFloor: c.address.floor ?? "",
          addressApartment: c.address.apartment ?? "",

          deliveryDate: c.deliveryDate,
          deliverySlot: c.deliverySlot,
          asap: c.asap,

          subtotal,
          deliveryFee,
          total,

          items: {
            create: items.map((it) => ({
              variantId: it.variantId,
              titleSnap: it.titleSnap,
              unitPrice: it.unitPrice,
              qty: it.qty,
            })),
          },
        },
        select: { id: true, total: true, status: true },
      });

      return order;
    });

    return NextResponse.json({ orderId: created.id, total: created.total, status: created.status });
  } catch (e: any) {
    const status = Number(e?.status) || 500;
    const message =
      status === 409 ? "Недостаточно остатков. Обновите корзину." : "Не удалось создать заказ";
    return NextResponse.json({ error: message }, { status });
  }
}
