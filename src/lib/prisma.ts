import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const shared = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const prisma = shared.prisma ?? new PrismaClient({
  transactionOptions: {maxWait:15000, timeout:30000},
  adapter: new PrismaPg({connectionString: process.env.DATABASE_URL}),
});
if (process.env.NODE_ENV !== "production") shared.prisma = prisma;
