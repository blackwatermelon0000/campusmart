import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  ProductStatus,
  VendorStatus,
} from "../src/generated/prisma/client";

dotenv.config({ path: ".env.local" });
dotenv.config();

if (process.env.NODE_ENV === "production") {
  throw new Error("Query analysis is limited to a development database.");
}
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set to analyze database queries.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

type ExplainRow = { "QUERY PLAN": string };

async function explain(
  title: string,
  query: string,
  ...values: string[]
): Promise<void> {
  const rows = await prisma.$queryRawUnsafe<ExplainRow[]>(
    `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) ${query}`,
    ...values,
  );
  console.log(`\n${title}\n${rows.map((row) => row["QUERY PLAN"]).join("\n")}`);
}

try {
  const cursor = await prisma.product.findMany({
    where: {
      status: ProductStatus.PUBLISHED,
      vendor: { status: VendorStatus.APPROVED },
    },
    orderBy: [{ title: "asc" }, { id: "asc" }],
    skip: 1199,
    take: 1,
    select: { id: true, title: true },
  });
  if (!cursor[0]) {
    throw new Error("The seeded catalogue is too small for a deep-page comparison.");
  }

  await explain(
    "Filtered catalogue page",
    `SELECT p.id, p.title, p.price_cents, c.name AS category_name, v.name AS vendor_name
     FROM products p
     JOIN categories c ON c.id = p.category_id
     JOIN vendors v ON v.id = p.vendor_id
     WHERE p.status = 'published'
       AND v.status = 'approved'
       AND (c.path = 'books' OR c.path LIKE 'books/%')
     ORDER BY p.title ASC, p.id ASC
     LIMIT 12 OFFSET 240`,
  );
  await explain(
    "Buyer order history",
    `SELECT o.id, o.status, o.total_cents, o.created_at
     FROM orders o
     WHERE o.buyer_id = 'user-052'
     ORDER BY o.created_at DESC
     LIMIT 50`,
  );
  await explain(
    "Public text search",
    `SELECT p.id
     FROM products p
     JOIN vendors v ON v.id = p.vendor_id
     WHERE p.status = 'published'
       AND v.status = 'approved'
       AND (p.title ILIKE '%Campus item 1990%'
         OR p.description ILIKE '%Campus item 1990%'
         OR v.name ILIKE '%Campus item 1990%')
     ORDER BY p.title ASC, p.id ASC
     LIMIT 12`,
  );
  await explain(
    "Deep catalogue page using OFFSET",
    `SELECT p.id
     FROM products p
     JOIN vendors v ON v.id = p.vendor_id
     WHERE p.status = 'published' AND v.status = 'approved'
     ORDER BY p.title ASC, p.id ASC
     LIMIT 12 OFFSET 1200`,
  );
  await explain(
    "Deep catalogue page using the catalogue keyset cursor",
    `SELECT p.id
     FROM products p
     JOIN vendors v ON v.id = p.vendor_id
     WHERE p.status = 'published'
       AND v.status = 'approved'
       AND (p.title > $1 OR (p.title = $1 AND p.id > $2))
     ORDER BY p.title ASC, p.id ASC
     LIMIT 12`,
    cursor[0].title,
    cursor[0].id,
  );
} finally {
  await prisma.$disconnect();
}
