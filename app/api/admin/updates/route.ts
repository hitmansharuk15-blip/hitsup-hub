import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import { getAllCategories } from "@/services/updates";
import { cleanAudioTitle } from "@/lib/utils";
import type { ContentType, PublishStatus, Update } from "@/types";
import { broadcastUpdate } from "@/lib/live/bus";
import { readJsonCached, writeJsonCached } from "@/lib/store/json-cache";

const DATA_DIR = path.join(process.cwd(), "data");
const UPDATES_FILE = path.join(DATA_DIR, "updates.json");
const DELETED_FILE = path.join(DATA_DIR, "deleted-updates.json");

const AUDIO_EXTS = new Set(["MP3", "WAV", "M4A", "OGG", "AAC", "FLAC"]);

interface IncomingFile {
  name: string;
  url: string;
  size: number;
  ext: string;
}

function readStore(): Update[] {
  return readJsonCached<Update[]>(UPDATES_FILE, []);
}

function writeStore(items: Update[]) {
  writeJsonCached(UPDATES_FILE, items);
}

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

function formatSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "1 MB";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/* ───────────────────────── POST (create / edit) ───────────────────────── */

export async function POST(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const slug =
      typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const categorySlug =
      typeof body.categorySlug === "string" ? body.categorySlug : "music";
    const status: PublishStatus =
      body.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";

    if (!title || !slug) {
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

    const categories = await getAllCategories();
    const category =
      categories.find((c) => c.slug === categorySlug) ?? categories[0];

    const tags = Array.isArray(body.tags)
      ? body.tags
          .map((t: string) => String(t).trim().toLowerCase())
          .filter(Boolean)
      : typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t: string) => t.trim().toLowerCase())
          .filter(Boolean)
      : [];

    const initials = session.user.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const existing = readStore();
    const incomingFiles: IncomingFile[] = Array.isArray(body.files)
      ? body.files
      : body.fileUrl
      ? [
          {
            name:
              body.fileName ||
              `${slug}.${(body.fileType || "mp3").toLowerCase()}`,
            url: body.fileUrl,
            size: 0,
            ext: (body.fileType || "MP3").toUpperCase(),
          },
        ]
      : [];

    const audioFiles = incomingFiles.filter((f) =>
      AUDIO_EXTS.has((f.ext || "").toUpperCase())
    );

    // Multiple audio files → save each song as its own record
    const shouldSplitAudio = audioFiles.length > 1;

    if (shouldSplitAudio) {
      const filtered = existing.filter((u) => u.slug !== slug);
      const takenSlugs = new Set(filtered.map((u) => u.slug));
      const nowIso = new Date().toISOString();

      const created: Update[] = audioFiles.map((f, idx) => {
        const songTitle = cleanAudioTitle(f.name, `Track ${idx + 1}`);
        const songSlug = makeSlug(songTitle, takenSlugs);

        return {
          id: `u_${Date.now().toString(36)}_${idx}_${Math.random()
            .toString(36)
            .slice(2, 5)}`,
          title: songTitle,
          slug: songSlug,
          excerpt: excerpt || `${songTitle} — ${category.name} song`,
          content: content || excerpt || songTitle,
          contentType: "AUDIO",
          categorySlug: category.slug,
          categoryName: category.name,
          tags: tags.length > 0 ? tags : ["music", "audio"],
          publishedAt: nowIso,
          author: {
            name: session.user.name,
            avatarInitials: initials || "AD",
          },
          featured: Boolean(body.featured),
          trending: Boolean(body.trending),
          editorsPick: Boolean(body.editorsPick),
          views: 0,
          downloads: 0,
          fileType: (f.ext || "MP3").toUpperCase(),
          fileSize: formatSize(f.size),
          fileName: f.name,
          fileUrl: f.url,
          status,
        };
      });

      writeStore([...created, ...filtered]);
      broadcastUpdate();

      return NextResponse.json(
        { update: created[0], updates: created, count: created.length },
        { status: 201 }
      );
    }

    // Single update save
    const primaryFile = incomingFiles[0];
    const existingIndex = body.id
      ? existing.findIndex((u) => u.id === body.id)
      : existing.findIndex((u) => u.slug === slug);

    const isAudio =
      AUDIO_EXTS.has((primaryFile?.ext || body.fileType || "").toUpperCase()) ||
      String(body.contentType || "").toUpperCase().includes("AUDIO");

    const finalTitle = isAudio
      ? cleanAudioTitle(primaryFile?.name || title, title)
      : title;

    const record: Update = {
      id: body.id || `u_${Date.now().toString(36)}`,
      title: finalTitle,
      slug,
      excerpt: excerpt || `${finalTitle} — ${category.name}`,
      content: content || excerpt || finalTitle,
      contentType: (isAudio
        ? "AUDIO"
        : body.contentType || "ARTICLE") as ContentType,
      categorySlug: category.slug,
      categoryName: category.name,
      tags,
      version: body.version || undefined,
      platform: body.platform || undefined,
      publishedAt: new Date().toISOString(),
      author: { name: session.user.name, avatarInitials: initials || "AD" },
      featured: Boolean(body.featured),
      trending: Boolean(body.trending),
      editorsPick: Boolean(body.editorsPick),
      views: 0,
      downloads: 0,
      fileType: primaryFile?.ext || body.fileType || undefined,
      fileSize: primaryFile?.size
        ? formatSize(primaryFile.size)
        : body.fileSize || undefined,
      fileName: primaryFile?.name || body.fileName || undefined,
      thumbnailUrl: body.thumbnailUrl || undefined,
      fileUrl: primaryFile?.url || body.fileUrl || undefined,
      status,
    };

    if (existingIndex >= 0) {
      record.views = existing[existingIndex].views;
      record.downloads = existing[existingIndex].downloads;
      existing[existingIndex] = record;
      writeStore(existing);
    } else {
      existing.unshift(record);
      writeStore(existing);
    }

    broadcastUpdate();

    return NextResponse.json({ update: record, count: 1 }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save update." },
      { status: 500 }
    );
  }
}

/* ───────────────────────── DELETE (remove update/draft) ───────────────────────── */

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

    const existing = readStore();

    const target = existing.find(
      (u) => (slug && u.slug === slug) || (id && u.id === id)
    );

    const remaining = existing.filter(
      (u) => !((slug && u.slug === slug) || (id && u.id === id))
    );

    if (target) {
      writeStore(remaining);

      // Remove uploaded files from public/uploads if present
      const pathsToRemove = [target.thumbnailUrl, target.fileUrl].filter(
        (p): p is string => Boolean(p && p.startsWith("/uploads/"))
      );

      for (const rel of pathsToRemove) {
        const abs = path.join(
          process.cwd(),
          "public",
          rel.replace(/^\//, "")
        );
        try {
          if (fs.existsSync(abs)) fs.unlinkSync(abs);
        } catch {
          // ignore file removal errors
        }
      }
    } else if (slug) {
      // Built-in fixture (u1..u9) — mark slug as deleted so it's hidden everywhere
      const prev = readJsonCached<string[]>(DELETED_FILE, []);
      if (!prev.some((s) => s.toLowerCase() === slug)) {
        writeJsonCached(DELETED_FILE, [...prev, slug]);
      }
    }

    broadcastUpdate();

    return NextResponse.json({ ok: true, deletedSlug: slug || id });
  } catch {
    return NextResponse.json(
      { error: "Could not delete update." },
      { status: 500 }
    );
  }
}