import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Keep Prisma Client generation available before a developer configures a database.
    url: process.env.DATABASE_URL ?? "postgresql://crumb:crumb@localhost:5432/crumb?schema=public",
  },
});
