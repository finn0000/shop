"use client";

import { useToast } from "@/store/toast";

export function Toast() {
  const message = useToast((s) => s.message);
  if (!message) return null;

  return (
    <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2">
      <div className="rounded-2xl bg-[#171717] px-4 py-3 text-sm text-white shadow-[0_12px_40px_rgba(0,0,0,0.25)]">
        {message}
      </div>
    </div>
  );
}
