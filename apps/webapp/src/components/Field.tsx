"use client";

import { ReactNode } from "react";

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="text-xs tracking-[0.14em] uppercase text-black/60">{label}</div>
      {children}
      {error ? <div className="text-xs text-[#5B1B2A]">{error}</div> : null}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[
        "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm",
        "outline-none focus:border-black/25 focus:ring-2 focus:ring-black/5",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={[
        "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm",
        "outline-none focus:border-black/25 focus:ring-2 focus:ring-black/5",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={[
        "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm",
        "outline-none focus:border-black/25 focus:ring-2 focus:ring-black/5",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3"
    >
      <div className="text-sm">{label}</div>
      <div
        className={[
          "h-6 w-11 rounded-full border border-black/10 p-0.5 transition",
          checked ? "bg-black" : "bg-black/10",
        ].join(" ")}
      >
        <div
          className={[
            "h-5 w-5 rounded-full bg-white transition",
            checked ? "translate-x-5" : "translate-x-0",
          ].join(" ")}
        />
      </div>
    </button>
  );
}
