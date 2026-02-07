export type Product = {
  slug: string;
  title: string;
  price: number;
  image: string;
  description: string;
};

export const mockProducts: Product[] = [
  {
    slug: "bordo-roses",
    title: "Бордо розы — строгая классика",
    price: 5490,
    image: "https://images.unsplash.com/photo-1548094967-e25cf8a34b0f?auto=format&fit=crop&w=1200&q=80",
    description: "Розы премиум, упаковка в графитовый крафт, лента бордо.",
  },
  {
    slug: "indigo-mix",
    title: "Индиго микс — современный букет",
    price: 6290,
    image: "https://images.unsplash.com/photo-1526045478516-99145907023c?auto=format&fit=crop&w=1200&q=80",
    description: "Сдержанная палитра, аккуратная композиция, подходит для любого повода.",
  },
];
