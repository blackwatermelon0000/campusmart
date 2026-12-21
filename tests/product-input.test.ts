import assert from "node:assert/strict";
import test from "node:test";
import { parseVendorProductInput } from "../src/lib/product-input";

const validInput = {
  title: "Desk lamp",
  description: "A useful study lamp.",
  price: "123.45",
  stock: "7",
  categoryId: "category-stationery",
};

test("converts a decimal PKR price to exact integer cents", () => {
  assert.equal(parseVendorProductInput(validInput)?.priceCents, 12345);
});

test("accepts a whole PKR price without fractional digits", () => {
  assert.equal(
    parseVendorProductInput({ ...validInput, price: "42" })?.priceCents,
    4200,
  );
});

test("rejects malformed or over-precise prices", () => {
  assert.equal(parseVendorProductInput({ ...validInput, price: "12.345" }), null);
  assert.equal(parseVendorProductInput({ ...validInput, price: "1e2" }), null);
});

test("rejects zero and prices above the supported maximum", () => {
  assert.equal(parseVendorProductInput({ ...validInput, price: "0" }), null);
  assert.equal(parseVendorProductInput({ ...validInput, price: "1000000.01" }), null);
});

test("accepts zero stock but rejects negative, fractional, and excessive stock", () => {
  assert.equal(parseVendorProductInput({ ...validInput, stock: "0" })?.stock, 0);
  assert.equal(parseVendorProductInput({ ...validInput, stock: "-1" }), null);
  assert.equal(parseVendorProductInput({ ...validInput, stock: "1.5" }), null);
  assert.equal(parseVendorProductInput({ ...validInput, stock: "10001" }), null);
});

test("rejects invalid names, descriptions, and missing categories", () => {
  assert.equal(parseVendorProductInput({ ...validInput, title: "ab" }), null);
  assert.equal(parseVendorProductInput({ ...validInput, title: "x".repeat(101) }), null);
  assert.equal(parseVendorProductInput({ ...validInput, description: "x".repeat(2001) }), null);
  assert.equal(parseVendorProductInput({ ...validInput, categoryId: "" }), null);
});
