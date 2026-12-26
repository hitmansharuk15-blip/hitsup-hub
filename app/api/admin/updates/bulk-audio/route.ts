import path from "path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import { getAllCategories } from "@/services/updates";
import { cleanAudioTitle } from "@/lib/utils";
import type { Update } from "@/types";
import { broadcastUpdate } from "@/lib/live/bus";
import { readJsonCached, writeJsonCached } from "@/lib/store/json-cache";

const DATA_DIR = path.join(process.cwd(), "data");
const UPDATES_FILE = path.join(DATA_DIR, "updates.json");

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

    const categories = await getAllCategories();
    const category =
      categories.find((c) => c.slug === categorySlug) ??
      categories.find((c) => c.slug === "music") ??
      categories[0];

    const existing = readStore();
    const takenSlugs = new Set(existing.map((u) => u.slug));

    const initials = session.user.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const nowIso = new Date().toISOString();
    const created: Update[] = [];

    for (const item of songs) {
      const fileName = String(item.fileName || "song.mp3");
      const title = cleanAudioTitle(
        String(item.title || fileName),
        "Untitled Song"
      );
      const slug = makeSlug(title, takenSlugs);

      const record: Update = {
        id: `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        slug,
        excerpt: String(item.excerpt || `${title} — audio track`),
        content: String(item.excerpt || title),
        contentType: "AUDIO",
        categorySlug: category.slug,
        categoryName: category.name,
        tags: ["music", "audio"],
        publishedAt: nowIso,
        author: { name: session.user.name, avatarInitials: initials || "AD" },
        featured: Boolean(item.featured),
        trending: Boolean(item.trending),
        editorsPick: false,
        views: 0,
        downloads: 0,
        fileType: String(item.fileType || "MP3").toUpperCase(),
        fileSize: String(item.fileSize || "1 MB"),
        fileName,
        fileUrl: String(item.fileUrl),
        status: "PUBLISHED",
      };

      created.push(record);
    }

    // Add new songs line by line at the top
    writeStore([...created.reverse(), ...existing]);

    // Notify all open public pages to refresh instantly (no manual reload)
    broadcastUpdate();

    return NextResponse.json(
      { count: created.length, updates: created },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save songs." },
      { status: 500 }
    );
  }
}