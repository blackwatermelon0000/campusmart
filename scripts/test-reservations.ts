import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  OrderStatus,
  PrismaClient,
  ProductStatus,
  UserRole,
  VendorStatus,
} from "../src/generated/prisma/client";

dotenv.config({ path: ".env.local" });
dotenv.config();

if (process.env.NODE_ENV === "production") {
  throw new Error("The reservation concurrency test cannot run in production.");
}
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set to run the reservation concurrency test.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const runId = randomUUID();
const userIds: string[] = [];
let vendorId: string | undefined;
let productId: string | undefined;

async function runTest(): Promise<void> {
  const { reserveProduct } = await import("../src/lib/reservations");
  const category = await prisma.category.findUnique({
    where: { id: "category-stationery" },
    select: { id: true },
  });
  if (!category) throw new Error("Seed the local database before running this test.");

  const vendorOwner = await prisma.user.create({
    data: {
      email: `reservation-vendor-${runId}@invalid.example`,
      passwordHash: "not-used-by-concurrency-test",
      name: "Reservation concurrency test vendor",
      role: UserRole.VENDOR,
    },
    select: { id: true },
  });
  userIds.push(vendorOwner.id);
  const vendor = await prisma.vendor.create({
    data: {
      ownerId: vendorOwner.id,
      slug: `reservation-test-${runId}`,
      name: "Reservation concurrency test vendor",
      status: VendorStatus.APPROVED,
    },
    select: { id: true },
  });
  vendorId = vendor.id;

  const buyers = await Promise.all(
    [1, 2].map((number) =>
      prisma.user.create({
        data: {
          email: `reservation-buyer-${number}-${runId}@invalid.example`,
          passwordHash: "not-used-by-concurrency-test",
          name: `Reservation concurrency buyer ${number}`,
          role: UserRole.BUYER,
        },
        select: { id: true },
      }),
    ),
  );
  userIds.push(...buyers.map((buyer) => buyer.id));

  const product = await prisma.product.create({
    data: {
      vendorId: vendor.id,
      categoryId: category.id,
      title: "Concurrency test product",
      priceCents: 500,
      stock: 1,
      status: ProductStatus.PUBLISHED,
    },
    select: { id: true },
  });
  productId = product.id;

  const results = await Promise.all(
    buyers.map((buyer) => reserveProduct(buyer.id, product.id, 1)),
  );
  assert.deepEqual(
    results.map((result) => result.status).sort(),
    ["created", "unavailable"],
  );

  const [remainingProduct, orderCount] = await Promise.all([
    prisma.product.findUnique({
      where: { id: product.id },
      select: { stock: true },
    }),
    prisma.order.count({
      where: {
        buyerId: { in: buyers.map((buyer) => buyer.id) },
        status: OrderStatus.RESERVED,
      },
    }),
  ]);
  assert.equal(remainingProduct?.stock, 0);
  assert.equal(orderCount, 1);
  console.log("Passed: only one of two buyers reserved the final unit.");
}

try {
  await runTest();
} finally {
  await prisma.$transaction(async (transaction) => {
    if (productId) {
      await transaction.order.deleteMany({
        where: { items: { some: { productId } } },
      });
      await transaction.product.deleteMany({ where: { id: productId } });
    }
    if (vendorId) await transaction.vendor.deleteMany({ where: { id: vendorId } });
    if (userIds.length > 0) {
      await transaction.user.deleteMany({ where: { id: { in: userIds } } });
    }
  });
  await prisma.$disconnect();
}
