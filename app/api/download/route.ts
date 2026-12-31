import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";

export const instant = false;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = (searchParams.get("slug") || "").trim();

    if (!slug) {
      return NextResponse.json({ error: "Slug required." }, { status: 400 });
    }

    // Atomically increment download count in Supabase
    const update = await prisma.update.update({
      where: { slug },
      data: { downloads: { increment: 1 } },
      include: {
        files: { select: { storageKey: true, originalName: true, mimeType: true }, take: 1 },
      },
    });

    const file = update.files[0];
    const fileUrl = file?.storageKey;

    if (!fileUrl) {
      return NextResponse.json({ error: "No file attached." }, { status: 404 });
    }

    const downloadName =
      file?.originalName || `${update.slug}${fileUrl.includes(".") ? "." + fileUrl.split(".").pop() : ""}`;

    // If Supabase public URL -> append ?download=filename to force attachment download
    if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
      const sep = fileUrl.includes("?") ? "&" : "?";
      const url = `${fileUrl}${sep}download=${encodeURIComponent(downloadName)}`;
      return NextResponse.redirect(url, 302);
    }

    // Local file in /public/uploads (local dev)
    if (fileUrl.startsWith("/uploads/")) {
      const abs = path.join(process.cwd(), "public", fileUrl.replace(/^\//, ""));
      if (fs.existsSync(abs)) {
        const buf = fs.readFileSync(abs);
        return new Response(buf, {
          headers: {
            "Content-Type": file?.mimeType || "application/octet-stream",
            "Content-Disposition": `attachment; filename="${encodeURIComponent(downloadName)}"`,
          },
        });
      }
    }

    return NextResponse.json({ error: "File not found." }, { status: 404 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Download failed." },
      { status: 500 }
    );
  }
}