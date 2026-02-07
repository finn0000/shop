"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/store/cart";
import { useToast } from "@/store/toast";

type VariantVM = {
  id: string;
  size: "S" | "M" | "L";
  price: number;
  onHand: number;
};

export function ProductVariantPicker(props: {
  productSlug: string;
  title: string;
  imageUrl?: string;
  variants: VariantVM[];
}) {
  const addLine = useCart((s) => s.addLine);
  const toast = useToast((s) => s.show);

  const sorted = useMemo(() => {
    const order = { S: 1, M: 2, L: 3 } as const;
    return [...props.variants].sort((a, b) => order[a.size] - order[b.size]);
  }, [props.variants]);

  const firstAvailable =
    sorted.find((v) => v.onHand > 0)?.id ?? sorted[0]?.id ?? "";

  const [selectedId, setSelectedId] = useState(firstAvailable);
  const selected = sorted.find((v) => v.id === selectedId) ?? sorted[0];

  const isAvailable = (selected?.onHand ?? 0) > 0;

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">Размер</div>
        <div className="text-sm text-black/70">
          {selected ? `${selected.price.toLocaleString("ru-RU")} ₽` : "—"}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {sorted.map((v) => {
          const active = v.id === selectedId;
          const disabled = v.onHand <= 0;

          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedId(v.id)}
              disabled={disabled}
              className={[
                "rounded-2xl border px-3 py-3 text-sm transition",
                active
                  ? "border-black/30 bg-black text-white"
                  : "border-black/10 bg-white",
                disabled ? "opacity-40" : "opacity-100",
                "active:scale-[0.98]",
              ].join(" ")}
            >
              <div className="font-medium">{v.size}</div>
              <div className={active ? "text-white/80 text-xs" : "text-black/50 text-xs"}>
                {disabled ? "нет" : "в наличии"}
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!selected || !isAvailable}
        onClick={() => {
          if (!selected) return;

          addLine({
            variantId: selected.id,
            productSlug: props.productSlug,
            title: props.title,
            size: selected.size,
            unitPrice: selected.price,
            imageUrl: props.imageUrl,
            qty: 1,
          });

          toast("Добавлено в корзину");

          const tg = (window as any)?.Telegram?.WebApp;
          tg?.HapticFeedback?.impactOccurred?.("light");
        }}
        className={[
          "w-full rounded-2xl px-4 py-4 text-sm font-medium shadow-[0_12px_40px_rgba(0,0,0,0.18)] transition active:scale-[0.99]",
          isAvailable ? "bg-[#171717] text-white" : "bg-black/10 text-black/40",
        ].join(" ")}
      >
        {isAvailable ? "Добавить в корзину" : "Нет в наличии"}
      </button>

      <div className="text-xs text-black/55">
        В корзину кладём конкретный вариант (S/M/L) по <code>variantId</code>.
      </div>
    </div>
  );
}
