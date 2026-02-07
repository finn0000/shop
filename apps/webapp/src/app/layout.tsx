import type { Metadata } from "next";
import "./globals.css";
import { Toast } from "@/components/Toast";
import { BottomBar } from "@/components/BottomBar";
import { TelegramBridge } from "@/components/TelegramBridge";


export const metadata: Metadata = {
  title: "Flower Shop",
  description: "Telegram Mini App — магазин цветов",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        {children}
        <TelegramBridge checkoutSubmitId="checkout-submit" />

        {/* Global UI */}
        <Toast />
        <BottomBar />
      </body>
    </html>
  );
}