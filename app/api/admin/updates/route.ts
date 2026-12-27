import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import { cleanAudioTitle } from "@/lib/utils";

const AUDIO_EXTS = new Set(["MP3", "WAV", "M4A", "OGG", "AAC", "FLAC"]);

function makeSlug(text: string, taken: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || `update-${Date.now().toString(36)}`;
  let slug = base;
  let i = 2;
  while (taken.has(slug)) {
    slug = `${base}-${i}`;
    i++;
  }
  taken.add(slug);
  return slug;
}

function parseSize(str?: string, bytes?: number): number {
  if (bytes && bytes > 0) return bytes;
  if (!str) return 1024 * 1024;
  const m = str.match(/([\d.]+)\s*(MB|KB)/i);
  if (!m) return 1024 * 1024;
  const val = parseFloat(m[1]);
  return m[2].toUpperCase() === "MB"
    ? Math.round(val * 1024 * 1024)
    : Math.round(val * 1024);
}

export async function POST(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const slugInput =
      typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const categorySlug =
      typeof body.categorySlug === "string" ? body.categorySlug : "technology";
    const status = body.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";

    if (!title || !slugInput) {
      return NextResponse.json(
        { error: "Title and slug are required." },
        { status: 400 }
      );
    }
    if (status === "PUBLISHED" && !excerpt) {
      return NextResponse.json(
        { error: "Short description is required to publish." },
        { status: 400 }
      );
    }

    const category =
      (await prisma.category.findUnique({ where: { slug: categorySlug } })) ??
      (await prisma.category.findFirst({ orderBy: { name: "asc" } }));

    if (!category) {
      return NextResponse.json({ error: "Category not found." }, { status: 400 });
    }

    let author =
      (await prisma.user.findUnique({ where: { email: session.user.email } })) ??
      (await prisma.user.findFirst({ where: { email: "admin@hitsup.local" } }));

    if (!author) {
      author = await prisma.user.create({
        data: {
          id: "usr_admin",
          name: session.user.name || "Hitsup Admin",
          email: session.user.email || "admin@hitsup.local",
          role: "SUPER_ADMIN",
        },
      });
    }

    const incomingFiles: {
      name: string;
      url: string;
      size?: number;
      ext?: string;
    }[] = Array.isArray(body.files)
      ? body.files
      : body.fileUrl
      ? [
          {
            name: body.fileName || `${slugInput}.${(body.fileType || "file").toLowerCase()}`,
            url: body.fileUrl,
            size: body.fileSize ? parseSize(body.fileSize) : undefined,
            ext: (body.fileType || "FILE").toUpperCase(),
          },
        ]
      : [];

    const audioFiles = incomingFiles.filter((f) =>
      AUDIO_EXTS.has((f.ext || "").toUpperCase())
    );

    const existingRows = await prisma.update.findMany({ select: { slug: true } });
    const takenSlugs = new Set(existingRows.map((r) => r.slug));

    /* Multiple audio files → create one song record per file */
    if (audioFiles.length > 1) {
      const createdIds: string[] = [];
      const now = new Date();
      const baseExcerpt = excerpt || `${category.name} audio`;
      const baseContent = content || excerpt || baseExcerpt;

      for (const f of audioFiles) {
        const songTitle = cleanAudioTitle(f.name, "Untitled Song");
        const songSlug = makeSlug(songTitle, takenSlugs);
        const fileType = (f.ext || "MP3").toUpperCase();
        const fileSizeBytes = f.size || parseSize(undefined, f.size);

        const created = await prisma.update.create({
          data: {
            title: songTitle,
            slug: songSlug,
            excerpt: baseExcerpt,
            content: baseContent,
            contentType: "AUDIO",
            status,
            categoryId: category.id,
            authorId: author.id,
            fileType,
            fileSize: `${Math.max(1, Math.round(fileSizeBytes / 1024 / 1024))} MB`,
            publishedAt: now,
            featured: Boolean(body.featured),
            trending: Boolean(body.trending),
            editorsPick: Boolean(body.editorsPick),
            files: {
              create: {
                storageKey: f.url,
                originalName: f.name,
                mimeType: "audio/mpeg",
                fileType,
                fileSize: fileSizeBytes,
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

      return NextResponse.json(
        { count: createdIds.length, ids: createdIds },
        { status: 201 }
      );
    }

    /* Single update */
    const primaryFile = incomingFiles[0];
    const isAudio =
      AUDIO_EXTS.has((primaryFile?.ext || body.fileType || "").toUpperCase()) ||
      String(body.contentType || "").toUpperCase().includes("AUDIO");

    const finalTitle = isAudio
      ? cleanAudioTitle(primaryFile?.name || title, title)
      : title;

    const slug = slugInput;
    const existing = await prisma.update.findUnique({ where: { slug } });

    const tags: string[] = Array.isArray(body.tags)
      ? body.tags.map((t: string) => String(t).trim()).filter(Boolean)
      : typeof body.tags === "string"
      ? body.tags.split(",").map((t: string) => t.trim()).filter(Boolean)
      : [];

    const data = {
      title: finalTitle,
      slug,
      excerpt: excerpt || `${finalTitle} — ${category.name}`,
      content: content || excerpt || finalTitle,
      contentType: (isAudio ? "AUDIO" : body.contentType || "ARTICLE") as never,
      status: status as never,
      categoryId: category.id,
      authorId: author.id,
      thumbnailUrl: body.thumbnailUrl || undefined,
      version: body.version || undefined,
      platform: body.platform || undefined,
      fileType: primaryFile?.ext || body.fileType || undefined,
      fileSize: primaryFile
        ? `${Math.max(1, Math.round((primaryFile.size || 1024 * 1024) / 1024 / 1024))} MB`
        : body.fileSize || undefined,
      featured: Boolean(body.featured),
      trending: Boolean(body.trending),
      editorsPick: Boolean(body.editorsPick),
      publishedAt: new Date(),
    };

    let savedId: string;

    if (existing) {
      const updated = await prisma.update.update({
        where: { id: existing.id },
        data,
      });
      savedId = updated.id;
    } else {
      const created = await prisma.update.create({ data });
      savedId = created.id;
    }

    // Replace files for this update
    await prisma.updateFile.deleteMany({ where: { updateId: savedId } });

    for (const f of incomingFiles) {
      const fileType = (f.ext || body.fileType || "FILE").toUpperCase();
      const fileSizeBytes = f.size || parseSize(body.fileSize);

      await prisma.updateFile.create({
        data: {
          updateId: savedId,
          storageKey: f.url,
          originalName: f.name,
          mimeType: fileType === "PDF" ? "application/pdf" : "application/octet-stream",
          fileType,
          fileSize: fileSizeBytes,
          isPublic: true,
          virusScanStatus: "CLEAN",
        },
      });
    }

    // Tags
    await prisma.updateTag.deleteMany({ where: { updateId: savedId } });
    for (const tName of tags) {
      const slugTag = tName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      if (!slugTag) continue;

      const tag = await prisma.tag.upsert({
        where: { slug: slugTag },
        update: {},
        create: { name: tName, slug: slugTag },
      });
      await prisma.updateTag.create({
        data: { updateId: savedId, tagId: tag.id },
      });
    }

    revalidatePath("/updates");
    revalidatePath("/categories");
    revalidatePath(`/categories/${category.slug}`);
    revalidatePath(`/updates/${slug}`);
    revalidatePath("/admin/updates");

    return NextResponse.json({ updateId: savedId, count: 1 }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not save update.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const slug = (searchParams.get("slug") || "").trim().toLowerCase();
    const id = (searchParams.get("id") || "").trim();

    if (!slug && !id) {
      return NextResponse.json(
        { error: "Update slug or id is required." },
        { status: 400 }
      );
    }

    const target = await prisma.update.findFirst({
      where: {
        OR: [
          ...(slug ? [{ slug }] : []),
          ...(id ? [{ id }] : []),
        ],
      },
    });

    if (target) {
      await prisma.update.delete({ where: { id: target.id } });

      revalidatePath("/updates");
      revalidatePath("/categories");
      revalidatePath(`/categories/${target.categoryId}`);
      revalidatePath(`/updates/${target.slug}`);
      revalidatePath("/admin/updates");

      return NextResponse.json({ ok: true, deletedSlug: target.slug });
    }

    return NextResponse.json({ ok: true, deletedSlug: slug || id });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not delete update.",
      },
      { status: 500 }
    );
  }
}