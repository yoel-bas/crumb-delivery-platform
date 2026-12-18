import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const createOrderSchema = z.object({
  restaurantId: z.string().min(1),
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.email(),
  deliveryAddress: z.string().trim().min(8).max(300),
  deliveryNotes: z.string().trim().max(500).optional(),
  deliveryLatitude: z.number().min(-90).max(90).optional(),
  deliveryLongitude: z.number().min(-180).max(180).optional(),
  items: z.array(z.object({ menuItemId: z.string().min(1), quantity: z.number().int().min(1).max(20) })).min(1).max(30),
}).refine(order => (order.deliveryLatitude === undefined) === (order.deliveryLongitude === undefined), {
  message: "Latitude and longitude must be provided together.",
  path: ["deliveryLatitude"],
});

const SERVICE_FEE_CENTS = 149;
const TAX_RATE_BPS = 887; // 8.87%; basis points keep the calculation in integer cents.

export async function POST(request: Request) {
  const input = createOrderSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return Response.json({ error: "Please check the order details.", details: input.error.flatten() }, { status: 400 });
  }

  const { restaurantId, items, ...customer } = input.data;
  const quantities = new Map<string, number>();
  for (const item of items) quantities.set(item.menuItemId, (quantities.get(item.menuItemId) ?? 0) + item.quantity);

  const restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
  if (!restaurant || !restaurant.isOpen) return Response.json({ error: "This restaurant is not taking orders." }, { status: 409 });

  const menuItems = await prisma.menuItem.findMany({ where: { id: { in: [...quantities.keys()] }, restaurantId, available: true } });
  if (menuItems.length !== quantities.size) {
    return Response.json({ error: "One or more dishes are unavailable. Refresh the menu and try again." }, { status: 409 });
  }

  // Prices come from the database, never from the browser, so a client cannot change the checkout total.
  const subtotalCents = menuItems.reduce((sum, item) => sum + item.priceCents * (quantities.get(item.id) ?? 0), 0);
  const deliveryFeeCents = restaurant.deliveryFeeCents;
  const taxCents = Math.round(((subtotalCents + deliveryFeeCents + SERVICE_FEE_CENTS) * TAX_RATE_BPS) / 10_000);

  const order = await prisma.$transaction(async tx => {
    const created = await tx.order.create({
      data: {
        orderNumber: `CM-${Date.now().toString().slice(-6)}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`,
        restaurantId,
        ...customer,
        subtotalCents,
        deliveryFeeCents,
        serviceFeeCents: SERVICE_FEE_CENTS,
        taxCents,
        totalCents: subtotalCents + deliveryFeeCents + SERVICE_FEE_CENTS + taxCents,
        items: { create: menuItems.map(item => ({ menuItemId: item.id, itemName: item.name, unitPriceCents: item.priceCents, quantity: quantities.get(item.id)! })) },
      },
      include: { restaurant: { select: { name: true, deliveryMins: true } }, items: true },
    });
    return created;
  });

  return Response.json({ order }, { status: 201 });
}
