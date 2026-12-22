import { NextResponse } from "next/server";
import { ProductStatus, VendorStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { withRequestLogging } from "@/lib/request-logging";

export const dynamic = "force-dynamic";

export const GET = withRequestLogging(
  "/api/products/[id]/stock",
  async (
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const { id } = await params;
    const product = await prisma.product.findFirst({
      where: {
        id,
        status: ProductStatus.PUBLISHED,
        vendor: { status: VendorStatus.APPROVED },
      },
      select: { stock: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Product was not found." } },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      { stock: product.stock },
      { headers: { "Cache-Control": "no-store" } },
    );
  },
);
