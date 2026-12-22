import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { expect, test } from "@playwright/test";
import dotenv from "dotenv";
import {
  OrderStatus,
  PrismaClient,
  ProductStatus,
  VendorStatus,
} from "../../src/generated/prisma/client";

dotenv.config({ path: ".env.local" });
dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set to run browser tests.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

let buyerEmail: string | undefined;

test.afterEach(async () => {
  if (!buyerEmail) return;

  await prisma.$transaction(async (transaction) => {
    const buyer = await transaction.user.findUnique({
      where: { email: buyerEmail },
      select: {
        id: true,
        orders: {
          select: {
            status: true,
            items: { select: { productId: true, quantity: true } },
          },
        },
      },
    });
    if (!buyer) return;

    for (const order of buyer.orders) {
      if (order.status !== OrderStatus.RESERVED) continue;
      for (const item of order.items) {
        await transaction.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    await transaction.order.deleteMany({ where: { buyerId: buyer.id } });
    await transaction.user.delete({ where: { id: buyer.id } });
  });
  buyerEmail = undefined;
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

test("registers a buyer, browses a listing, reserves it, and opens the order", async ({
  page,
}) => {
  const product = await prisma.product.findFirst({
    where: {
      status: ProductStatus.PUBLISHED,
      stock: { gt: 0 },
      vendor: { status: VendorStatus.APPROVED },
    },
    orderBy: { id: "asc" },
    select: { id: true, title: true },
  });
  assert.ok(product, "Seed an in-stock product from an approved vendor first.");

  buyerEmail = `campusmart-e2e-${randomUUID()}@invalid.example`;
  await page.goto("/register");
  await page.getByLabel("Your name").fill("CampusMart browser test");
  await page.getByLabel("Email address").fill(buyerEmail);
  await page.getByLabel("Password").fill("CampusMartBrowserTest!2026");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/account$/);

  await page.goto(`/products?q=${encodeURIComponent(product.title)}`);
  const productLink = page.getByRole("link", {
    name: product.title,
    exact: true,
  });
  await expect(productLink).toHaveAttribute("href", `/products/${product.id}`);
  await productLink.click();
  await expect(page).toHaveURL(new RegExp(`/products/${product.id}$`));
  await expect(
    page.getByRole("heading", { name: product.title, exact: true }),
  ).toBeVisible();
  await page.getByLabel("Quantity").fill("1");
  await page.getByRole("button", { name: "Reserve item" }).click();

  await expect(page).toHaveURL(/\/account\/orders\/[^?]+\?reserved=1$/);
  await expect(page.getByRole("heading", { name: "Order details" })).toBeVisible();
  await expect(page.getByRole("heading", { name: product.title })).toBeVisible();
  await expect(page.getByText(/reserved/)).toBeVisible();
});

test("moves through the catalogue with keyset cursors", async ({ page }) => {
  for (const sort of ["name", "price-asc", "price-desc"]) {
    const url = sort === "name" ? "/products" : `/products?sort=${sort}`;
    await page.goto(url);
    const firstPageTitles = await page
      .locator(".product-card h3")
      .allTextContents();

    await expect(page.getByText(/Page 1 of \d+/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      /after=/,
    );
    await page.getByRole("link", { name: "Next" }).click();

    await expect(page.getByText(/Page 2 of \d+/)).toBeVisible();
    const secondPageTitles = await page
      .locator(".product-card h3")
      .allTextContents();
    assert.notDeepEqual(secondPageTitles, firstPageTitles);

    await page.getByRole("link", { name: "Previous" }).click();
    await expect(page.getByText(/Page 1 of \d+/)).toBeVisible();
    assert.deepEqual(
      await page.locator(".product-card h3").allTextContents(),
      firstPageTitles,
    );
  }

  await page.goto("/products?after=missing-product&page=2");
  await expect(page.getByRole("status")).toHaveText(
    "That page changed. Showing the first page instead.",
  );
  await expect(page.getByText(/Page 1 of \d+/)).toBeVisible();
});
