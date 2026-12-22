import { NextRequest, NextResponse } from "next/server";
import { getPublicProductsAfterCursor } from "@/lib/catalogue";
import { withRequestLogging } from "@/lib/request-logging";

export const GET = withRequestLogging(
  "/api/products",
  async (request: NextRequest) => {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const category = request.nextUrl.searchParams.get("category") ?? undefined;
  const cursor = request.nextUrl.searchParams.get("cursor");

  if (query.length > 100 || (category?.length ?? 0) > 100) {
    return NextResponse.json(
      { error: { code: "INVALID_QUERY", message: "Search text or category is too long." } },
      { status: 400 },
    );
  }

  const results = await getPublicProductsAfterCursor(query, category ?? "", cursor);
  if (results === null) {
    return NextResponse.json(
      { error: { code: "INVALID_CURSOR", message: "The product cursor is invalid." } },
      { status: 400 },
    );
  }

  const page = results.slice(0, 5);
  const nextCursor = results.length > 5 ? page[page.length - 1].id : null;

    return NextResponse.json({
      products: page.map(({ id, title, priceCents, image }) => ({
        id,
        title,
        priceCents,
        image,
      })),
      nextCursor,
    });
  },
);
