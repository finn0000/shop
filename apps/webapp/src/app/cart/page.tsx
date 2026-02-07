"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/cart";

export default function CartPage() {
  const router = useRouter();

  const lines = useCart((s) => s.lines);
  const subtotal = useCart((s) => s.subtotal());
  const count = useCart((s) => s.count());
  const inc = useCart((s) => s.inc);
  const dec = useCart((s) => s.dec);
  const removeLine = useCart((s) => s.removeLine);

  const deliveryFee = subtotal >= 7000 ? 0 : 490;
  const total = subtotal + deliveryFee;

  return (
    <main className="min-h-dvh bg-[#FAF7F2] text-[#171717]">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-black/10 bg-[#FAF7F2]/90 backdrop-blur">
        <div className="mx-auto max-w-md px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-sm text-black/70">
            ← Каталог
          </Link>
          <div className="text-base font-medium">Корзина</div>
          <div className="text-sm text-black/60">{count} шт.</div>
        </div>
      </header>

      {/* Content */}
      <section className="mx-auto max-w-md px-4 py-4 pb-32 space-y-3">
        {lines.length === 0 ? (
          <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-black/70">
            Корзина пустая.
          </div>
        ) : (
          lines.map((l) => (
            <div
              key={l.key}
              className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
            >
              <div className="flex gap-3">
                {/* Image */}
                <div className="relative h-20 w-24 overflow-hidden rounded-xl bg-black/5 shrink-0">
                  <Image
                    src={l.imageUrl || "/uploads/products/01.jpg"}
                    alt={l.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {l.title}
                      </div>
                      <div className="mt-1 text-xs text-black/55">
                        Размер: {l.size}
                      </div>
                      <div className="mt-1 text-xs text-black/55">
                        {l.unitPrice.toLocaleString("ru-RU")} ₽ / шт.
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeLine(l.key)}
                      className="text-xs text-black/50"
                    >
                      удалить
                    </button>
                  </div>

                  {/* Qty + price */}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-black/10 bg-white px-2 py-2">
                      <button
                        type="button"
                        onClick={() => dec(l.key)}
                        className="h-8 w-8 rounded-xl border border-black/10 active:scale-[0.95] transition"
                      >
                        –
                      </button>
                      <div className="w-8 text-center text-sm">{l.qty}</div>
                      <button
                        type="button"
                        onClick={() => inc(l.key)}
                        className="h-8 w-8 rounded-xl border border-black/10 active:scale-[0.95] transition"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-sm font-medium">
                      {(l.unitPrice * l.qty).toLocaleString("ru-RU")} ₽
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Totals */}
        <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between text-sm">
            <div className="text-black/70">Подытог</div>
            <div>{subtotal.toLocaleString("ru-RU")} ₽</div>
          </div>

          <div className="mt-2 flex items-center justify-between text-sm">
            <div className="text-black/70">Доставка</div>
            <div>
              {deliveryFee === 0
                ? "Бесплатно"
                : `${deliveryFee.toLocaleString("ru-RU")} ₽`}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm font-medium">Итого</div>
            <div className="text-base font-semibold">
              {total.toLocaleString("ru-RU")} ₽
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <button
        type="button"
        disabled={lines.length === 0}
        onClick={() => {
          const tg = (window as any)?.Telegram?.WebApp;
          tg?.HapticFeedback?.impactOccurred?.("medium");
          router.push("/checkout");
        }}
        className={[
          "fixed bottom-4 left-1/2 w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 rounded-2xl px-4 py-4 text-center text-sm font-medium transition",
          "active:scale-[0.99]",
          lines.length
            ? "bg-[#171717] text-white shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
            : "bg-black/10 text-black/40",
        ].join(" ")}
      >
        Оформить заказ
      </button>
    </main>
  );
}
