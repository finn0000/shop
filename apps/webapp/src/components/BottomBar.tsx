"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/store/cart";

export function BottomBar() {
  const pathname = usePathname();
  const count = useCart((s) => s.count());
  const subtotal = useCart((s) => s.subtotal());

  // не показываем на страницах, где уже есть CTA
  if (pathname === "/cart" || pathname === "/checkout") return null;
  const tg = (typeof window !== "undefined" && (window as any)?.Telegram?.WebApp) ? true : false;
  if (tg) return null;


  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[min(28rem,calc(100%-2rem))] -translate-x-1/2">
      <Link
        href="/cart"
        className="flex items-center justify-between rounded-2xl bg-[#171717] px-4 py-4 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,0.18)] active:scale-[0.99] transition"
      >
        <span>Корзина</span>
        <span className="text-white/80">
          {count > 0 ? `${count} шт. · ${subtotal.toLocaleString("ru-RU")} ₽` : "пусто"}
        </span>
      </Link>
    </div>
  );
}
