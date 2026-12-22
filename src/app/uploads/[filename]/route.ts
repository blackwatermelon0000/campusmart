import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { withRequestLogging } from "@/lib/request-logging";

const imageTypes = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
} as const;

function isImageExtension(value: string): value is keyof typeof imageTypes {
  return value === "jpg" || value === "png" || value === "webp";
}

export const GET = withRequestLogging(
  "/uploads/[filename]",
  async (
    _request: Request,
    { params }: { params: Promise<{ filename: string }> },
  ) => {
    const { filename } = await params;
    const match =
      /^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\.(jpg|png|webp)$/i.exec(
        filename,
      );
    if (!match) return new Response("Not found", { status: 404 });
    const extension = match[2].toLowerCase();
    if (!isImageExtension(extension)) return new Response("Not found", { status: 404 });

    try {
      const bytes = await readFile(join(process.cwd(), "uploads", "products", filename));
      return new Response(bytes, {
        headers: {
          "Cache-Control": "public, max-age=31536000, immutable",
          "Content-Type": imageTypes[extension],
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        return new Response("Not found", { status: 404 });
      }
      throw error;
    }
  },
);
