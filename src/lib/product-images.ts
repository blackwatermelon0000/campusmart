export const maximumProductImages = 5;
export const maximumProductImageBytes = 5 * 1024 * 1024;

export type ImageFileData = {
  type: string;
  size: number;
  arrayBuffer(): Promise<ArrayBuffer>;
};

export type ValidatedProductImage = {
  extension: "jpg" | "png" | "webp";
  bytes: Uint8Array;
};

export type ProductImageValidation =
  | { images: ValidatedProductImage[] }
  | { error: "image-limit" | "images" };

function imageExtension(bytes: Uint8Array): ValidatedProductImage["extension"] | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpg";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

export async function validateProductImages(
  files: readonly ImageFileData[],
  existingCount: number,
): Promise<ProductImageValidation> {
  if (existingCount + files.length > maximumProductImages) {
    return { error: "image-limit" };
  }

  const images: ValidatedProductImage[] = [];
  for (const file of files) {
    if (file.size < 1 || file.size > maximumProductImageBytes) {
      return { error: "images" };
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const extension = imageExtension(bytes);
    const expectedType =
      extension === "jpg"
        ? "image/jpeg"
        : extension === "png"
          ? "image/png"
          : extension === "webp"
            ? "image/webp"
            : null;
    if (!extension || file.type !== expectedType || bytes.byteLength !== file.size) {
      return { error: "images" };
    }

    images.push({ extension, bytes });
  }

  return { images };
}
