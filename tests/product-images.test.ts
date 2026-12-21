import assert from "node:assert/strict";
import test from "node:test";
import {
  maximumProductImageBytes,
  validateProductImages,
  type ImageFileData,
} from "../src/lib/product-images";

function imageFile(type: string, values: number[]): ImageFileData {
  const bytes = new Uint8Array(values);
  return {
    type,
    size: bytes.byteLength,
    arrayBuffer: async () => bytes.buffer,
  };
}

test("accepts a PNG whose file signature matches its MIME type", async () => {
  const result = await validateProductImages(
    [imageFile("image/png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
    0,
  );
  assert.ok("images" in result);
  assert.equal(result.images[0].extension, "png");
});

test("accepts JPEG and WebP file signatures", async () => {
  const result = await validateProductImages(
    [
      imageFile("image/jpeg", [0xff, 0xd8, 0xff]),
      imageFile("image/webp", [
        0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
      ]),
    ],
    0,
  );
  assert.ok("images" in result);
  assert.deepEqual(result.images.map((image) => image.extension), ["jpg", "webp"]);
});

test("rejects a MIME type that does not match the file signature", async () => {
  const result = await validateProductImages(
    [imageFile("image/png", [0xff, 0xd8, 0xff])],
    0,
  );
  assert.deepEqual(result, { error: "images" });
});

test("rejects unsupported image contents", async () => {
  const result = await validateProductImages(
    [imageFile("image/png", [1, 2, 3, 4])],
    0,
  );
  assert.deepEqual(result, { error: "images" });
});

test("rejects oversized files before reading their content", async () => {
  const file: ImageFileData = {
    type: "image/png",
    size: maximumProductImageBytes + 1,
    arrayBuffer: async () => {
      throw new Error("Oversized upload must not be read.");
    },
  };
  assert.deepEqual(await validateProductImages([file], 0), { error: "images" });
});

test("enforces five images across existing and newly uploaded files", async () => {
  const files = Array.from({ length: 2 }, () =>
    imageFile("image/png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  );
  assert.deepEqual(await validateProductImages(files, 4), { error: "image-limit" });
});
