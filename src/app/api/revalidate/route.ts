import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { withRequestLogging } from "@/lib/request-logging";

const cacheTags = ["products", "catalogue", "vendors", "categories", "reviews"];

export const POST = withRequestLogging(
  "/api/revalidate",
  async (request: Request) => {
  const secret = process.env.REVALIDATION_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Cache revalidation is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const suppliedSecret = request.headers.get("x-revalidation-secret");
  if (!suppliedSecret) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const expected = Buffer.from(secret);
  const supplied = Buffer.from(suppliedSecret);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  for (const tag of cacheTags) {
    revalidateTag(tag, "max");
  }

    return NextResponse.json(
      { revalidated: true, tags: cacheTags },
      { headers: { "Cache-Control": "no-store" } },
    );
  },
);
