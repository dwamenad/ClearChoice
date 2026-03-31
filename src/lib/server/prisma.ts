import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "@/generated/prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient | null
}

const connectionString = process.env.DATABASE_URL

export const prisma = connectionString
  ? globalForPrisma.prisma ??
    new PrismaClient({
      adapter: new PrismaPg({
        connectionString,
      }),
    })
  : null

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}
