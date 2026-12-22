import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as typeof globalThis & {
  campusmartPrisma?: PrismaClient;
};

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL must be set before using the database.");
  }

  const adapter = new PrismaPg({ connectionString, max: 5 });
  const client = new PrismaClient({
    adapter,
    log: [{ emit: "event", level: "query" }],
  });
  client.$on("query", (query) => {
    if (query.duration >= 100) {
      console.warn(
        JSON.stringify({
          event: "database.slow_query",
          durationMs: query.duration,
          thresholdMs: 100,
        }),
      );
    }
  });
  return client;
}

export const prisma = globalForPrisma.campusmartPrisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.campusmartPrisma = prisma;
}
