import {
  OrderStatus,
  ProductStatus,
  VendorStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type ReservationResult =
  | { status: "created"; orderId: string }
  | { status: "unavailable" };

export async function reserveProduct(
  buyerId: string,
  productId: string,
  quantity: number,
): Promise<ReservationResult> {
  return prisma.$transaction(async (transaction) => {
    const product = await transaction.product.findFirst({
      where: {
        id: productId,
        status: ProductStatus.PUBLISHED,
        vendor: { status: VendorStatus.APPROVED },
      },
      select: { priceCents: true },
    });

    if (!product) return { status: "unavailable" };

    const stockUpdate = await transaction.product.updateMany({
      where: {
        id: productId,
        status: ProductStatus.PUBLISHED,
        stock: { gte: quantity },
        vendor: { is: { status: VendorStatus.APPROVED } },
      },
      data: { stock: { decrement: quantity } },
    });
    if (stockUpdate.count !== 1) return { status: "unavailable" };

    const order = await transaction.order.create({
      data: {
        buyerId,
        status: OrderStatus.RESERVED,
        totalCents: product.priceCents * quantity,
        items: {
          create: {
            productId,
            quantity,
            unitPriceCents: product.priceCents,
          },
        },
      },
      select: { id: true },
    });

    return { status: "created", orderId: order.id };
  });
}
