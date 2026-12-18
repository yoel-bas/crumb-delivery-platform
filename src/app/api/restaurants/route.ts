import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const cuisine = url.searchParams.get("cuisine");
  const search = url.searchParams.get("q")?.trim();

  const restaurants = await prisma.restaurant.findMany({
    where: {
      isOpen: true,
      ...(cuisine && cuisine !== "All" ? { cuisine: { contains: cuisine, mode: "insensitive" } } : {}),
      ...(search ? {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { cuisine: { contains: search, mode: "insensitive" } },
          { menuItems: { some: { name: { contains: search, mode: "insensitive" }, available: true } } },
        ],
      } : {}),
    },
    include: { menuItems: { where: { available: true }, orderBy: { name: "asc" } } },
    orderBy: [{ rating: "desc" }, { name: "asc" }],
  });

  return Response.json(restaurants.map(restaurant => ({
    ...restaurant,
    rating: Number(restaurant.rating),
  })), { headers: { "Cache-Control": "no-store" } });
}
