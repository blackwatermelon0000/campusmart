import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRequestLogging } from "@/lib/request-logging";

export const dynamic = "force-dynamic";

export const GET = withRequestLogging("/api/health", async (_request: Request) => {
  void _request;
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        status: "degraded",
        database: "not_configured",
        message: "Add DATABASE_URL when PostgreSQL is connected.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { status: "ok", database: "connected" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Health check database query failed:", error);
    return NextResponse.json(
      { status: "degraded", database: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
});
