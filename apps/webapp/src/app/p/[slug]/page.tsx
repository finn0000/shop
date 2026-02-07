import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductVariantPicker } from "@/components/ProductVariantPicker";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      slug: true,
      title: true,
      description: true,
      basePrice: true,
      imageUrl: true,
      isActive: true,
      variants: {
        select: {
          id: true,
          size: true,
          priceDelta: true,
          stock: { select: { onHand: true } },
        },
      },
    },
  });

  if (!product || !product.isActive) return notFound();

  const variants = product.variants.map((v) => ({
    id: v.id,
    size: v.size as "S" | "M" | "L",
    price: product.basePrice + v.priceDelta,
    onHand: v.stock?.onHand ?? 0,
  }));

  return (
    <main className="min-h-dvh bg-[#FAF7F2] text-[#171717]">
      <header className="sticky top-0 z-10 border-b border-black/10 bg-[#FAF7F2]/90 backdrop-blur">
        <div className="mx-auto max-w-md px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-sm text-black/70">
              ← Каталог
            </Link>
            <div className="text-sm text-black/60">Товар</div>
            <div className="w-[64px]" />
          </div>

          <h1 className="mt-2 text-xl font-semibold leading-tight">{product.title}</h1>
        </div>
      </header>

      <section className="mx-auto max-w-md px-4 py-4 space-y-4">
        <div className="rounded-2xl border border-black/10 bg-white overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="relative aspect-[4/3] bg-black/5">
            <Image
              src={product.imageUrl || "/uploads/products/01.jpg"}
              alt={product.title}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="p-4">
            <p className="text-sm text-black/70">
              {product.description ?? "Описание скоро появится."}
            </p>
          </div>
        </div>

        <ProductVariantPicker
          productSlug={product.slug}
          title={product.title}
          imageUrl={product.imageUrl ?? ""}
          variants={variants}
        />
      </section>
    </main>
  );
}
