import Link from "next/link";
import Image from "next/image";
import { headers } from "next/headers";

type CatalogItem = {
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  priceFrom: number;
  inStock: boolean;
};

async function getCatalog(): Promise<CatalogItem[]> {
  const h = await headers();
  const host = h.get("host") ?? "127.0.0.1:3000";

  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";

  const res = await fetch(`${protocol}://${host}/api/catalog`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load catalog");

  const data = (await res.json()) as { items: CatalogItem[] };
  return data.items;
}

export default async function Page() {
  const items = await getCatalog();

  return (
    <main className="min-h-dvh bg-[#FAF7F2] text-[#171717]">
      <header className="sticky top-0 z-10 border-b border-black/10 bg-[#FAF7F2]/90 backdrop-blur">
        <div className="mx-auto max-w-md px-4 py-4">
          <div className="text-xs tracking-[0.18em] uppercase text-black/60">
            Москва · доставка сегодня
          </div>
          <h1 className="mt-1 text-2xl font-semibold leading-tight">
            Цветы с премиум-подачей
          </h1>
        </div>
      </header>

      <section className="mx-auto max-w-md px-4 py-4">
        <div className="grid grid-cols-1 gap-4">
          {items.map((p) => (
            <Link
              key={p.slug}
              href={`/p/${p.slug}`}
              className="group rounded-2xl border border-black/10 bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] overflow-hidden"
            >
              <div className="relative aspect-[4/3] bg-black/5">
                <Image
                  src={p.imageUrl || "/uploads/products/01.jpg"}
                  alt={p.title}
                  fill
                  unoptimized
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />

                {!p.inStock && (
                  <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs border border-black/10">
                    Нет в наличии
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-medium leading-snug">{p.title}</h2>
                  <div className="shrink-0 rounded-full bg-black/5 px-3 py-1 text-sm">
                    от {p.priceFrom.toLocaleString("ru-RU")} ₽
                  </div>
                </div>

                <p className="mt-2 text-sm text-black/65 line-clamp-2">
                  {p.description}
                </p>

                <div className="mt-3 text-sm font-medium text-[#5B1B2A]">
                  Смотреть →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
