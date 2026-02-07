import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      total: true,
      deliveryFee: true,
      subtotal: true,
      customerName: true,
      customerPhone: true,
      addressStreet: true,
      addressHouse: true,
      addressBuilding: true,
      addressEntrance: true,
      addressFloor: true,
      addressApartment: true,
      deliveryDate: true,
      deliverySlot: true,
      asap: true,
      items: { select: { titleSnap: true, unitPrice: true, qty: true } },
      createdAt: true,
    },
  });

  if (!order) return notFound();

  return (
    <main className="min-h-dvh bg-[#FAF7F2] text-[#171717]">
      <header className="sticky top-0 z-10 border-b border-black/10 bg-[#FAF7F2]/90 backdrop-blur">
        <div className="mx-auto max-w-md px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-sm text-black/70">← Каталог</Link>
          <div className="text-base font-medium">Заказ</div>
          <div className="w-[64px]" />
        </div>
      </header>

      <section className="mx-auto max-w-md px-4 py-4 space-y-3">
        <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="text-xs tracking-[0.18em] uppercase text-black/60">Готово</div>
          <div className="mt-2 text-xl font-semibold">Спасибо! Заказ создан</div>
          <div className="mt-1 text-sm text-black/65">
            Номер: <span className="font-medium">{order.id}</span>
          </div>
          <div className="mt-3 text-sm">
            Итого: <span className="font-semibold">{order.total.toLocaleString("ru-RU")} ₽</span>
          </div>
          <div className="mt-2 text-xs text-black/55">Статус: {order.status}</div>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="text-sm font-medium">Состав</div>
          <div className="mt-3 space-y-2">
            {order.items.map((it, idx) => (
              <div key={idx} className="flex items-start justify-between gap-3 text-sm">
                <div className="text-black/80">{it.titleSnap}</div>
                <div className="text-black/70">
                  {it.qty} × {it.unitPrice.toLocaleString("ru-RU")} ₽
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-black/10 pt-3 text-sm space-y-1">
            <div className="flex justify-between"><span className="text-black/60">Подытог</span><span>{order.subtotal.toLocaleString("ru-RU")} ₽</span></div>
            <div className="flex justify-between"><span className="text-black/60">Доставка</span><span>{order.deliveryFee === 0 ? "Бесплатно" : `${order.deliveryFee.toLocaleString("ru-RU")} ₽`}</span></div>
            <div className="flex justify-between font-medium"><span>Итого</span><span>{order.total.toLocaleString("ru-RU")} ₽</span></div>
          </div>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="text-sm font-medium">Доставка</div>
          <div className="mt-2 text-sm text-black/70">
            {order.addressStreet}, {order.addressHouse}
            {order.addressBuilding ? `, корп. ${order.addressBuilding}` : ""}
            {order.addressEntrance ? `, подъезд ${order.addressEntrance}` : ""}
            {order.addressFloor ? `, этаж ${order.addressFloor}` : ""}
            {order.addressApartment ? `, кв. ${order.addressApartment}` : ""}
          </div>

          <div className="mt-2 text-sm text-black/70">
            {order.asap ? "Как можно скорее" : `${order.deliveryDate} · ${order.deliverySlot}`}
          </div>

          <div className="mt-2 text-xs text-black/55">
            Контакт: {order.customerName}, {order.customerPhone}
          </div>
        </div>
      </section>
    </main>
  );
}
