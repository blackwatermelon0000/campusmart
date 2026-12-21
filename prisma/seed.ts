import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  OrderStatus,
  PrismaClient,
  ProductStatus,
  UserRole,
  VendorStatus,
} from "../src/generated/prisma/client";

function getRequiredEnvironmentValue(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} must be set before running the seed.`);
  }
  return value;
}

const connectionString = getRequiredEnvironmentValue("DATABASE_URL");
const demoPassword = getRequiredEnvironmentValue("SEED_DEMO_PASSWORD");

if (process.env.NODE_ENV === "production") {
  throw new Error("The demo seed is only allowed outside production.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function seed() {
  const passwordHash = await bcrypt.hash(demoPassword, 10);

  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.category.deleteMany({ where: { parentId: { not: null } } });
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const users = Array.from({ length: 500 }, (_, index) => {
    const number = String(index + 1).padStart(3, "0");
    const role =
      index === 0
        ? UserRole.ADMIN
        : index <= 50
          ? UserRole.VENDOR
          : UserRole.BUYER;

    return {
      id: `user-${number}`,
      email: `user-${number}@campusmart.test`,
      passwordHash,
      name: `Campus User ${number}`,
      role,
    };
  });
  await prisma.user.createMany({ data: users });

  const vendors = Array.from({ length: 50 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return {
      id: `vendor-${number}`,
      ownerId: `user-${String(index + 2).padStart(3, "0")}`,
      slug: `campus-shop-${number}`,
      name: `Campus Shop ${number}`,
      description: `A student-run campus shop number ${number}.`,
      status: index < 40 ? VendorStatus.APPROVED : VendorStatus.PENDING,
    };
  });
  await prisma.vendor.createMany({ data: vendors });

  await prisma.category.createMany({
    data: [
      { id: "category-books", slug: "books", name: "Books", path: "books" },
      {
        id: "category-stationery",
        slug: "stationery",
        name: "Stationery",
        path: "stationery",
      },
      { id: "category-arts", slug: "arts", name: "Arts & crafts", path: "arts" },
      {
        id: "category-services",
        slug: "services",
        name: "Services",
        path: "services",
      },
    ],
  });
  await prisma.category.create({
    data: {
      id: "category-engineering-books",
      parentId: "category-books",
      slug: "engineering",
      name: "Engineering",
      path: "books/engineering",
    },
  });

  const categoryIds = [
    "category-books",
    "category-stationery",
    "category-arts",
    "category-services",
    "category-engineering-books",
  ];
  const products = Array.from({ length: 2000 }, (_, index) => {
    const number = String(index + 1).padStart(4, "0");
    return {
      id: `product-${number}`,
      vendorId: `vendor-${String((index % 50) + 1).padStart(2, "0")}`,
      categoryId: categoryIds[index % categoryIds.length],
      title: `Campus item ${number}`,
      description: `A sample marketplace listing number ${number}.`,
      priceCents: 5000 + ((index * 137) % 250000),
      stock: (index % 20) + 1,
      status:
        index % 5 === 0 ? ProductStatus.DRAFT : ProductStatus.PUBLISHED,
    };
  });
  await prisma.product.createMany({ data: products });

  const buyerIds = Array.from({ length: 449 }, (_, index) =>
    `user-${String(index + 52).padStart(3, "0")}`,
  );
  const statuses = [
    OrderStatus.RESERVED,
    OrderStatus.CONFIRMED,
    OrderStatus.COMPLETED,
    OrderStatus.CANCELLED,
  ];
  const orders = Array.from({ length: 5000 }, (_, index) => {
    const number = String(index + 1).padStart(4, "0");
    const product = products[index % products.length];
    const quantity = (index % 3) + 1;

    return {
      id: `order-${number}`,
      buyerId: buyerIds[index % buyerIds.length],
      status: statuses[index % statuses.length],
      totalCents: product.priceCents * quantity,
      quantity,
      productId: product.id,
      unitPriceCents: product.priceCents,
    };
  });

  await prisma.order.createMany({
    data: orders.map(({ id, buyerId, status, totalCents }) => ({
      id,
      buyerId,
      status,
      totalCents,
    })),
  });
  await prisma.orderItem.createMany({
    data: orders.map((order) => ({
      orderId: order.id,
      productId: order.productId,
      quantity: order.quantity,
      unitPriceCents: order.unitPriceCents,
    })),
  });

  console.log("Seeded 500 users, 50 vendors, 2,000 products, and 5,000 orders.");
  console.log(`Seed account password: ${demoPassword}`);
}

seed()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
