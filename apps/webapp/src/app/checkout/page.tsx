"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useCart } from "@/store/cart";
import { checkoutSchema } from "@/lib/validation";

type CheckoutInput = z.infer<typeof checkoutSchema>;

function nextDaysISO(count: number) {
  const out: string[] = [];
  const d = new Date();
  for (let i = 0; i < count; i++) {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    out.push(x.toISOString().slice(0, 10)); // YYYY-MM-DD
  }
  return out;
}

const DELIVERY_SLOTS = [
  "10:00–12:00",
  "12:00–14:00",
  "14:00–16:00",
  "16:00–18:00",
  "18:00–20:00",
] as const;

function calcDeliveryFee(subtotal: number) {
  return subtotal >= 7000 ? 0 : 490;
}

export default function CheckoutPage() {
  const router = useRouter();

  const lines = useCart((s) => s.lines);
  const subtotal = useCart((s) => s.subtotal());
  const clear = useCart((s) => s.clear);

  const deliveryFee = calcDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;

  const dates = useMemo(() => nextDaysISO(7), []);

  const form = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      comment: "",
      recipientIsOther: false,
      recipientName: "",
      recipientPhone: "",
      address: {
        street: "",
        house: "",
        building: "",
        entrance: "",
        floor: "",
        apartment: "",
      },
      deliveryDate: dates[0],
      deliverySlot: DELIVERY_SLOTS[0],
      asap: false,
    },
    mode: "onBlur",
  });

  const recipientIsOther = form.watch("recipientIsOther");
  const asap = form.watch("asap");

  const onSubmit = async (values: CheckoutInput) => {
    if (lines.length === 0) {
      alert("Корзина пустая");
      return;
    }

    const payload = {
      checkout: values,
      lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })),
    };

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const tg = (window as any)?.Telegram?.WebApp;
      tg?.HapticFeedback?.notificationOccurred?.("error");
      alert(data?.error ?? "Не удалось создать заказ");
      return;
    }

    clear();

    const tg = (window as any)?.Telegram?.WebApp;
    tg?.HapticFeedback?.notificationOccurred?.("success");

    router.push(`/order/${data.orderId}`);
  };

  return (
    <main className="min-h-dvh bg-[#FAF7F2] text-[#171717]">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-black/10 bg-[#FAF7F2]/90 backdrop-blur">
        <div className="mx-auto max-w-md px-4 py-4 flex items-center justify-between">
          <Link href="/cart" className="text-sm text-black/70">
            ← Корзина
          </Link>
          <div className="text-base font-medium">Оформление</div>
          <div className="w-[72px]" />
        </div>
      </header>

      <section className="mx-auto max-w-md px-4 py-4 pb-28 space-y-3">
        {/* Summary */}
        <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="text-sm font-medium">Итоги</div>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <div className="text-black/70">Подытог</div>
              <div>{subtotal.toLocaleString("ru-RU")} ₽</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-black/70">Доставка</div>
              <div>
                {deliveryFee === 0 ? "Бесплатно" : `${deliveryFee.toLocaleString("ru-RU")} ₽`}
              </div>
            </div>
            <div className="pt-2 border-t border-black/10 flex items-center justify-between">
              <div className="font-medium">Итого</div>
              <div className="text-base font-semibold">{total.toLocaleString("ru-RU")} ₽</div>
            </div>
            <div className="text-xs text-black/55">
              Бесплатная доставка от 7 000 ₽ (MVP правило)
            </div>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-3"
        >
          {/* Contacts */}
          <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-3">
            <div className="text-sm font-medium">Контакты</div>

            <div>
              <label className="text-xs text-black/60">Имя</label>
              <input
                className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                placeholder="Отто"
                {...form.register("customerName")}
              />
              {form.formState.errors.customerName && (
                <div className="mt-1 text-xs text-red-600">
                  {form.formState.errors.customerName.message as string}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs text-black/60">Телефон</label>
              <input
                className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                placeholder="+7 999 123-45-67"
                inputMode="tel"
                {...form.register("customerPhone")}
              />
              {form.formState.errors.customerPhone && (
                <div className="mt-1 text-xs text-red-600">
                  {form.formState.errors.customerPhone.message as string}
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4"
                {...form.register("recipientIsOther")}
              />
              Получатель — другой человек
            </label>

            {recipientIsOther && (
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="text-xs text-black/60">Имя получателя</label>
                  <input
                    className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                    placeholder="Имя получателя"
                    {...form.register("recipientName")}
                  />
                </div>
                <div>
                  <label className="text-xs text-black/60">Телефон получателя</label>
                  <input
                    className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                    placeholder="+7 999 123-45-67"
                    inputMode="tel"
                    {...form.register("recipientPhone")}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Address */}
          <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-3">
            <div className="text-sm font-medium">Адрес доставки</div>

            <div>
              <label className="text-xs text-black/60">Улица</label>
              <input
                className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                placeholder="Тверская"
                {...form.register("address.street")}
              />
              {form.formState.errors.address?.street && (
                <div className="mt-1 text-xs text-red-600">
                  {form.formState.errors.address.street.message as string}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-black/60">Дом</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                  placeholder="10"
                  {...form.register("address.house")}
                />
                {form.formState.errors.address?.house && (
                  <div className="mt-1 text-xs text-red-600">
                    {form.formState.errors.address.house.message as string}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-black/60">Корпус</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                  placeholder="1"
                  {...form.register("address.building")}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs text-black/60">Подъезд</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                  placeholder="2"
                  {...form.register("address.entrance")}
                />
              </div>
              <div>
                <label className="text-xs text-black/60">Этаж</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                  placeholder="5"
                  {...form.register("address.floor")}
                />
              </div>
              <div>
                <label className="text-xs text-black/60">Квартира</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                  placeholder="12"
                  {...form.register("address.apartment")}
                />
              </div>
            </div>
          </div>

          {/* Delivery */}
          <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-3">
            <div className="text-sm font-medium">Время доставки</div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4" {...form.register("asap")} />
              Доставить как можно скорее
            </label>

            {!asap && (
              <>
                <div>
                  <label className="text-xs text-black/60">Дата</label>
                  <select
                    className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                    {...form.register("deliveryDate")}
                  >
                    {dates.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-black/60">Слот</label>
                  <select
                    className="mt-1 w-full rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
                    {...form.register("deliverySlot")}
                  >
                    {DELIVERY_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          {/* Comment */}
          <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-3">
            <div className="text-sm font-medium">Комментарий</div>
            <textarea
              className="w-full min-h-[88px] rounded-2xl border border-black/10 px-3 py-3 text-sm bg-white"
              placeholder="Например: позвонить за 10 минут до приезда"
              {...form.register("comment")}
            />
          </div>

          {/* Submit */}
          <button
            id="checkout-submit"
            type="submit"
            disabled={lines.length === 0 || form.formState.isSubmitting}
            onClick={() => {
              const tg = (window as any)?.Telegram?.WebApp;
              tg?.HapticFeedback?.impactOccurred?.("light");
            }}
            className={[
              "fixed bottom-4 left-1/2 w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 rounded-2xl px-4 py-4 text-center text-sm font-medium transition",
              "active:scale-[0.99]",
              lines.length && !form.formState.isSubmitting
                ? "bg-[#171717] text-white shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
                : "bg-black/10 text-black/40",
            ].join(" ")}
          >
            {form.formState.isSubmitting ? "Создаём заказ…" : "Подтвердить заказ"}
          </button>
        </form>
      </section>
    </main>
  );
}
