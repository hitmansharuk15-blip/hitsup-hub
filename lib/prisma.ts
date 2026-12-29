import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Use Session Pooler (5432) for driver-adapter pg on Vercel.
// Transaction Pooler (6543) can fail with prepared statement issues.
const connectionString =
  process.env.DIRECT_URL || process.env.DATABASE_URL!;

const adapter = new PrismaPg({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 5,
});

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}