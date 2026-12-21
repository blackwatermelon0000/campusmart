import assert from "node:assert/strict";
import test from "node:test";
import { formatPrice } from "../src/lib/products";

test("formats a product price as Pakistani rupees", () => {
  const formatted = formatPrice(5100);
  assert.match(formatted, /Rs/);
  assert.match(formatted, /51/);
});

test("rounds cents to the whole-rupee display used by the marketplace", () => {
  assert.match(formatPrice(1299), /13/);
});
