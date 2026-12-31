import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export const instant = false;

/* POST /api/views  → increment view count by 1 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";

    if (!slug) {
      return NextResponse.json({ error: "Slug is required." }, { status: 400 });
    }

    // Atomic increment at database level (safe for concurrent requests)
    const updated = await prisma.update.update({
      where: { slug },
      data: { views: { increment: 1 } },
      select: { views: true },
    });

    revalidatePath(`/updates/${slug}`);
    revalidatePath("/updates");

    return NextResponse.json({ ok: true, views: updated.views });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not increment views.",
      },
      { status: 500 }
    );
  }
}

/* GET /api/views?slug=xxx  → read current view count */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = (searchParams.get("slug") || "").trim();

    if (!slug) {
      return NextResponse.json({ error: "Slug is required." }, { status: 400 });
    }

    const row = await prisma.update.findUnique({
      where: { slug },
      select: { views: true },
    });

    if (!row) {
      return NextResponse.json({ error: "Update not found." }, { status: 404 });
    }

    return NextResponse.json({ views: row.views });
  } catch {
    return NextResponse.json(
      { error: "Could not read views." },
      { status: 500 }
    );
  }
}