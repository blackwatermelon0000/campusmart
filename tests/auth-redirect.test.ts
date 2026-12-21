import assert from "node:assert/strict";
import test from "node:test";
import { UserRole } from "../src/generated/prisma/client";
import { defaultPathForRole, postLoginPath, safeInternalPath } from "../src/lib/auth-redirect";

test("keeps a safe internal path with its query and fragment", () => {
  assert.equal(safeInternalPath("/products/book?page=2#details"), "/products/book?page=2#details");
});

test("rejects external redirect URLs", () => {
  assert.equal(safeInternalPath("https://example.com"), null);
});

test("rejects protocol-relative and backslash paths", () => {
  assert.equal(safeInternalPath("//example.com"), null);
  assert.equal(safeInternalPath("/\\example.com"), null);
});

test("rejects control characters in redirect paths", () => {
  assert.equal(safeInternalPath("/account\n/admin"), null);
});

test("chooses the correct home page for every role", () => {
  assert.equal(defaultPathForRole(UserRole.BUYER), "/account");
  assert.equal(defaultPathForRole(UserRole.VENDOR), "/vendor/dashboard");
  assert.equal(defaultPathForRole(UserRole.ADMIN), "/admin");
});

test("only redirects into protected sections allowed for the user's role", () => {
  assert.equal(postLoginPath("/account/orders", UserRole.BUYER), "/account/orders");
  assert.equal(postLoginPath("/account/orders", UserRole.VENDOR), "/vendor/dashboard");
  assert.equal(postLoginPath("/admin/reports", UserRole.BUYER), "/account");
});

test("allows a safe public path after sign-in", () => {
  assert.equal(postLoginPath("/products/book", UserRole.BUYER), "/products/book");
});
