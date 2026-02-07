"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/store/cart";

type Props = {
  slug: string;
  title: string;
  image?: string;
  unitPrice: number;
};

export function AddToCartButton({ slug, title, image, unitPrice }: Props) {
  const addLine = useCart((s) => s.addLine);
  const [size, setSize] = useState<"S" | "M" | "L">("M");

  const lineKey = useMemo(() => `${slug}|size:${size}`, [slug, size]);

  return (
    <div className="mt-4">
      <div className="grid grid-cols-3 gap-2">
        {(["S", "M", "L"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSize(s)}
            className={[
              "rounded-xl border px-3 py-2 text-sm",
              s === size
                ? "border-black/30 bg-black text-white"
                : "border-black/10 bg-white hover:bg-black/5",
            ].join(" ")}
          >
            Размер {s}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          addLine({
            key: lineKey,
            slug,
            title,
            image,
            unitPrice,
            options: { size },
          })
        }
        className="mt-3 block w-full rounded-2xl bg-[#171717] px-4 py-3 text-center text-sm font-medium text-white"
      >
        Добавить в корзину
      </button>

      <div className="mt-2 text-xs text-black/55">
        Выбран размер: <span className="font-medium text-black/70">{size}</span>
      </div>
    </div>
  );
}