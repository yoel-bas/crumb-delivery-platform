import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: RouteContext<"/api/orders/[id]">) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      subtotalCents: true,
      deliveryFeeCents: true,
      serviceFeeCents: true,
      taxCents: true,
      totalCents: true,
      createdAt: true,
      restaurant: { select: { name: true, deliveryMins: true } },
      items: { select: { itemName: true, unitPriceCents: true, quantity: true } },
    },
  });
  if (!order) return Response.json({ error: "Order not found." }, { status: 404 });
  return Response.json({ order }, { headers: { "Cache-Control": "no-store" } });
}
