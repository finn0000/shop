import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    slug: "bordo-roses",
    title: "Бордо розы — строгая классика",
    description: "Розы премиум, графитовая упаковка, лента бордо.",
    basePrice: 5490,
    stockM: 12,
    imageUrl: "/uploads/products/01.jpg",
  },
  {
    slug: "indigo-mix",
    title: "Индиго микс — современный букет",
    description: "Сдержанная палитра, аккуратная композиция.",
    basePrice: 6290,
    stockM: 10,
    imageUrl: "/uploads/products/02.jpg",
  },
  {
    slug: "milk-peony",
    title: "Молочные пионы — мягкая роскошь",
    description: "Светлая гамма, премиальная подача.",
    basePrice: 7190,
    stockM: 8,
    imageUrl: "/uploads/products/03.jpg",
  },
  {
    slug: "graphite-tulips",
    title: "Графит и тюльпаны — минимализм",
    description: "Чистая форма, современный стиль.",
    basePrice: 4190,
    stockM: 20,
    imageUrl: "/uploads/products/04.jpg",
  },
  {
    slug: "scarlet-energy",
    title: "Алый акцент — энергия",
    description: "Яркий букет без крика.",
    basePrice: 5890,
    stockM: 9,
    imageUrl: "/uploads/products/05.jpg",
  },
  {
    slug: "winter-white",
    title: "Зимний белый — воздух",
    description: "Белые цветы с лёгкой зеленью.",
    basePrice: 6490,
    stockM: 7,
    imageUrl: "/uploads/products/06.jpg",
  },
  {
    slug: "evening-burgundy",
    title: "Вечерний бордо — глубина",
    description: "Глубокие оттенки и фактура.",
    basePrice: 6990,
    stockM: 6,
    imageUrl: "/uploads/products/07.jpg",
  },
  {
    slug: "soft-pink",
    title: "Нежно-розовый — деликатно",
    description: "Мягкая палитра, аккуратная геометрия.",
    basePrice: 4990,
    stockM: 18,
    imageUrl: "/uploads/products/08.jpg",
  },
  {
    slug: "blue-hour",
    title: "Синий час — индиго",
    description: "Холодные полутона и строгая форма.",
    basePrice: 7390,
    stockM: 5,
    imageUrl: "/uploads/products/09.jpg",
  },
  {
    slug: "season-hit",
    title: "Сезонный хит",
    description: "Лучшее из сезона.",
    basePrice: 5590,
    stockM: 15,
    imageUrl: "/uploads/products/10.jpg",
  },
] as const;

// Цена относительно размера M
const SIZE_PRICE = {
  S: -900,
  M: 0,
  L: 1400,
} as const;

// Остатки относительно M
const SIZE_STOCK_MULT = {
  S: 1.4,
  M: 1.0,
  L: 0.7,
} as const;

function makeSku(slug: string, size: "S" | "M" | "L") {
  return `FS-${slug.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}-${size}`;
}

async function main() {
  console.log("Seeding products…");

  // ⚠️ Заказы не трогаем
  await prisma.stockItem.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();

  for (const p of products) {
    const created = await prisma.product.create({
      data: {
        slug: p.slug,
        title: p.title,
        description: p.description,
        basePrice: p.basePrice,
        imageUrl: p.imageUrl,
        isActive: true,
        variants: {
          create: (["S", "M", "L"] as const).map((size) => ({
            sku: makeSku(p.slug, size),
            size,
            priceDelta: SIZE_PRICE[size],
            stock: {
              create: {
                onHand: Math.max(
                  0,
                  Math.round(p.stockM * SIZE_STOCK_MULT[size])
                ),
              },
            },
          })),
        },
      },
    });

    console.log(`✔ Seeded: ${created.slug}`);
  }

  console.log(
    `Done. Products: ${products.length}, variants: ${products.length * 3}`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
