export type VendorProductInput = {
  title: string;
  description: string;
  priceCents: number;
  stock: number;
  categoryId: string;
};

export function parseVendorProductInput(fields: {
  title: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
}): VendorProductInput | null {
  const title = fields.title.trim();
  const description = fields.description.trim();
  const categoryId = fields.categoryId.trim();
  const rawPrice = fields.price.trim();
  const rawStock = fields.stock.trim();

  if (
    title.length < 3 ||
    title.length > 100 ||
    description.length > 2000 ||
    !/^\d+(?:\.\d{1,2})?$/.test(rawPrice) ||
    !/^\d+$/.test(rawStock) ||
    !categoryId
  ) {
    return null;
  }

  const [wholePrice, fractionalPrice = ""] = rawPrice.split(".");
  const priceCents =
    Number(wholePrice) * 100 + Number(fractionalPrice.padEnd(2, "0"));
  const stock = Number(rawStock);

  if (
    !Number.isSafeInteger(priceCents) ||
    priceCents < 1 ||
    priceCents > 100_000_000 ||
    !Number.isSafeInteger(stock) ||
    stock > 10_000
  ) {
    return null;
  }

  return { title, description, priceCents, stock, categoryId };
}
