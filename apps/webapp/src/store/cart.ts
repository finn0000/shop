"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  key: string; // = variantId
  variantId: string;
  productSlug: string;
  title: string;
  size: "S" | "M" | "L";
  unitPrice: number;
  qty: number;
  imageUrl?: string;
};

type CartState = {
  lines: CartLine[];

  addLine: (line: Omit<CartLine, "key" | "qty"> & { qty?: number }) => void;
  removeLine: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  inc: (key: string) => void;
  dec: (key: string) => void;
  clear: () => void;

  subtotal: () => number;
  count: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],

      addLine: (line) => {
        const qtyToAdd = Math.max(1, Math.min(99, Math.floor(line.qty ?? 1)));
        const key = line.variantId;

        set((state) => {
          const idx = state.lines.findIndex((l) => l.key === key);
          if (idx >= 0) {
            const next = [...state.lines];
            next[idx] = {
              ...next[idx],
              qty: Math.min(99, next[idx].qty + qtyToAdd),
            };
            return { lines: next };
          }
          return {
            lines: [
              ...state.lines,
              {
                key,
                variantId: line.variantId,
                productSlug: line.productSlug,
                title: line.title,
                size: line.size,
                unitPrice: line.unitPrice,
                qty: qtyToAdd,
                imageUrl: line.imageUrl,
              },
            ],
          };
        });
      },

      removeLine: (key) =>
        set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),

      setQty: (key, qty) => {
        const nextQty = Math.max(0, Math.min(99, Math.floor(qty)));
        set((state) => {
          if (nextQty === 0) {
            return { lines: state.lines.filter((l) => l.key !== key) };
          }
          return {
            lines: state.lines.map((l) => (l.key === key ? { ...l, qty: nextQty } : l)),
          };
        });
      },

      inc: (key) => {
        const l = get().lines.find((x) => x.key === key);
        if (!l) return;
        get().setQty(key, l.qty + 1);
      },

      dec: (key) => {
        const l = get().lines.find((x) => x.key === key);
        if (!l) return;
        get().setQty(key, l.qty - 1);
      },

      clear: () => set({ lines: [] }),

      subtotal: () => get().lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
      count: () => get().lines.reduce((sum, l) => sum + l.qty, 0),
    }),
    { name: "flower_cart_v1" }
  )
);
