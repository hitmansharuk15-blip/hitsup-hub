import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import { cleanAudioTitle } from "@/lib/utils";

function makeSlug(text: string, taken: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || `song-${Date.now().toString(36)}`;
  let slug = base;
  let i = 2;
  while (taken.has(slug)) {
    slug = `${base}-${i}`;
    i++;
  }
  taken.add(slug);
  return slug;
}

export async function POST(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const categorySlug =
      typeof body.categorySlug === "string" ? body.categorySlug : "music";
    const songs = Array.isArray(body.songs) ? body.songs : [];

    if (songs.length === 0) {
      return NextResponse.json({ error: "No songs to upload." }, { status: 400 });
    }

    let category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });

    if (!category) {
      category =
        (await prisma.category.findUnique({ where: { slug: "music" } })) ??
        (await prisma.category.findFirst({ orderBy: { name: "asc" } }));
    }

    if (!category) {
      return NextResponse.json({ error: "No category found." }, { status: 400 });
    }

    const author =
      (await prisma.user.findUnique({ where: { email: session.user.email } })) ??
      (await prisma.user.findFirst({ where: { email: "admin@hitsup.local" } })) ??
      (await prisma.user.create({
        data: {
          id: "usr_admin",
          name: session.user.name || "Hitsup Admin",
          email: session.user.email || "admin@hitsup.local",
          role: "SUPER_ADMIN",
        },
      }));

    const existing = await prisma.update.findMany({ select: { slug: true } });
    const takenSlugs = new Set(existing.map((u) => u.slug));

    const createdIds: string[] = [];
    const now = new Date();

    for (const item of songs) {
      const fileName = String(item.fileName || "song.mp3");
      const title = cleanAudioTitle(
        String(item.title || fileName),
        "Untitled Song"
      );
      const slug = makeSlug(title, takenSlugs);

      const fileType = String(item.fileType || "MP3").toUpperCase();
      const fileSizeStr = String(item.fileSize || "1 MB");
      const numericSize = (() => {
        const m = fileSizeStr.match(/([\d.]+)\s*(MB|KB)/i);
        if (!m) return 1024 * 1024;
        const val = parseFloat(m[1]);
        return m[2].toUpperCase() === "MB"
          ? Math.round(val * 1024 * 1024)
          : Math.round(val * 1024);
      })();

      const created = await prisma.update.create({
        data: {
          title,
          slug,
          excerpt: String(item.excerpt || `${title} — audio track`),
          content: String(item.excerpt || title),
          contentType: "AUDIO",
          status: "PUBLISHED",
          categoryId: category.id,
          authorId: author.id,
          fileType,
          fileSize: fileSizeStr,
          publishedAt: now,
          views: 0,
          downloads: 0,
          featured: Boolean(item.featured),
          trending: Boolean(item.trending),
          editorsPick: false,
          files: {
            create: {
              storageKey: String(item.fileUrl),
              originalName: fileName,
              mimeType: "audio/mpeg",
              fileType,
              fileSize: numericSize,
              isPublic: true,
              virusScanStatus: "CLEAN",
            },
          },
        },
      });

      createdIds.push(created.id);
    }

    revalidatePath("/updates");
    revalidatePath("/categories");
    revalidatePath(`/categories/${category.slug}`);
    revalidatePath("/admin/updates");
    revalidatePath("/admin/updates/new");
    revalidatePath("/admin/add-music");

    return NextResponse.json(
      { count: createdIds.length, ids: createdIds },
      { status: 201 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not save songs to database.",
      },
      { status: 500 }
    );
  }
}