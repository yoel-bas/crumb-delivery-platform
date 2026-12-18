import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

type SeedMenuItem = [name: string, description: string, category: string, priceCents: number];
const restaurants: { id: string; slug: string; name: string; cuisine: string; rating: number; deliveryMins: number; deliveryFeeCents: number; items: SeedMenuItem[] }[] = [
  { id: "miso", slug: "miso-and-maki", name: "Miso & Maki", cuisine: "Japanese · Sushi · Ramen", rating: 4.9, deliveryMins: 25, deliveryFeeCents: 0, items: [["Salmon crunch roll", "Salmon, cucumber, avocado, crispy shallot", "Sushi", 1450], ["Spicy miso ramen", "Slow-simmered broth, chili tare, jammy egg", "Ramen", 1850], ["Crispy gyoza", "Pan-seared dumplings, ginger ponzu", "Small plates", 850]] },
  { id: "nonna", slug: "nonnas-table", name: "Nonna’s Table", cuisine: "Italian · Pasta · Pizza", rating: 4.8, deliveryMins: 30, deliveryFeeCents: 149, items: [["Rigatoni alla vodka", "Tomato cream, parmesan, fresh basil", "Pasta", 1900], ["Burrata & tomato", "Heirloom tomato, basil oil, grilled sourdough", "Small plates", 1600], ["Hot honey pizza", "Mozzarella, pepperoni, fermented chili honey", "Pizza", 2100]] },
  { id: "green", slug: "good-greens", name: "Good Greens", cuisine: "Healthy · Bowls · Salads", rating: 4.7, deliveryMins: 20, deliveryFeeCents: 0, items: [["Crispy tofu bowl", "Sesame tofu, brown rice, crunchy greens", "Bowls", 1450], ["Green goddess salad", "Avocado, chickpeas, herby dressing", "Salads", 1350], ["Mango smoothie", "Mango, banana, oat milk", "Drinks", 850]] },
  { id: "taco", slug: "taco-social", name: "Taco Social", cuisine: "Mexican · Tacos · Burritos", rating: 4.9, deliveryMins: 25, deliveryFeeCents: 99, items: [["Birria taco trio", "Slow-braised beef, consommé, onion", "Tacos", 1600], ["Street corn", "Charred corn, lime crema, cotija", "Sides", 700], ["Smash guacamole", "Avocado, lime, toasted pepitas, chips", "Sides", 950]] },
  { id: "bun", slug: "soft-spot", name: "Soft Spot", cuisine: "Burgers · American · Shakes", rating: 4.8, deliveryMins: 30, deliveryFeeCents: 199, items: [["Double smash burger", "Two patties, American cheese, house sauce", "Burgers", 1750], ["Truffle fries", "Shoestring fries, parmesan, truffle aioli", "Sides", 900], ["Vanilla bean shake", "Real vanilla bean, hand-spun", "Drinks", 800]] },
  { id: "curry", slug: "curry-leaf", name: "Curry Leaf", cuisine: "Indian · Curry · Vegetarian", rating: 4.9, deliveryMins: 35, deliveryFeeCents: 0, items: [["Butter chicken", "Tandoor chicken, tomato makhani sauce", "Mains", 1850], ["Paneer tikka masala", "Charred paneer, spiced tomato cream", "Mains", 1700], ["Garlic naan", "Clay-oven bread, garlic butter", "Sides", 500]] },
];

async function main() {
  for (const restaurant of restaurants) {
    const { items, ...data } = restaurant;
    await prisma.restaurant.upsert({ where: { id: data.id }, update: data, create: data });
    for (const [name, description, category, priceCents] of items) {
      await prisma.menuItem.upsert({
        where: { id: `${data.id}-${name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}` },
        update: { name, description, category, priceCents, restaurantId: data.id, available: true },
        create: { id: `${data.id}-${name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`, restaurantId: data.id, name, description, category, priceCents },
      });
    }
  }
  console.log(`Seeded ${restaurants.length} restaurants and ${restaurants.reduce((n, r) => n + r.items.length, 0)} menu items.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => prisma.$disconnect());
