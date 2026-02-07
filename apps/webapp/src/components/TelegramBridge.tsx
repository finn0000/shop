"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/store/cart";

function getTg() {
  return (window as any)?.Telegram?.WebApp;
}

export function TelegramBridge(props: { checkoutSubmitId?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  const count = useCart((s) => s.count());
  const subtotal = useCart((s) => s.subtotal());

  const state = useMemo(() => {
    // базовые состояния по роутам
    if (pathname === "/") {
      return {
        back: false,
        main: count > 0,
        mainText: count > 0 ? `Корзина · ${count} шт.` : "Корзина",
        onMain: () => router.push("/cart"),
        onBack: () => {},
      };
    }

    if (pathname?.startsWith("/p/")) {
      return {
        back: true,
        main: count > 0,
        mainText: count > 0 ? `Корзина · ${count} шт.` : "Корзина",
        onMain: () => router.push("/cart"),
        onBack: () => router.back(),
      };
    }

    if (pathname === "/cart") {
      return {
        back: true,
        main: true,
        mainText: count > 0 ? `Оформить · ${subtotal.toLocaleString("ru-RU")} ₽` : "Корзина пуста",
        onMain: () => {
          if (count <= 0) return;
          router.push("/checkout");
        },
        onBack: () => router.push("/"),
      };
    }

    if (pathname === "/checkout") {
      return {
        back: true,
        main: true,
        mainText: "Подтвердить заказ",
        onMain: () => {
          // триггерим submit формы
          const btn = document.getElementById(props.checkoutSubmitId ?? "checkout-submit");
          (btn as HTMLButtonElement | null)?.click();
        },
        onBack: () => router.push("/cart"),
      };
    }

    if (pathname?.startsWith("/order/")) {
      return {
        back: false,
        main: true,
        mainText: "В каталог",
        onMain: () => router.push("/"),
        onBack: () => {},
      };
    }

    return {
      back: false,
      main: false,
      mainText: "",
      onMain: () => {},
      onBack: () => {},
    };
  }, [pathname, count, subtotal, router, props.checkoutSubmitId]);

  useEffect(() => {
    const tg = getTg();
    if (!tg) return;

    tg.ready();
    tg.expand();

    // BackButton
    if (state.back) {
      tg.BackButton.show();
      tg.BackButton.onClick(state.onBack);
    } else {
      tg.BackButton.hide();
    }

    // MainButton
    if (state.main) {
      tg.MainButton.setText(state.mainText);
      tg.MainButton.show();

      // Визуальные параметры (можно настроить)
      tg.MainButton.color = "#171717";
      tg.MainButton.textColor = "#FFFFFF";

      tg.MainButton.onClick(state.onMain);
    } else {
      tg.MainButton.hide();
    }

    return () => {
      // снимаем обработчики чтобы не накапливались
      try {
        tg.BackButton.offClick(state.onBack);
      } catch {}
      try {
        tg.MainButton.offClick(state.onMain);
      } catch {}
    };
  }, [state]);

  // чтобы можно было скрыть наш BottomBar (кастомный) при TG
  return null;
}
