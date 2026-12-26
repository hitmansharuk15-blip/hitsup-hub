import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";

const ALLOWED_EXT = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "mp4",
  "mp3",
  "wav",
  "m4a",
  "ogg",
  "pdf",
  "zip",
  "rar",
  "7z",
  "apk",
  "docx",
  "xlsx",
  "pptx",
  "txt",
]);

const MAX_SIZE = 50 * 1024 * 1024; // 50 MB per file

function sanitize(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json({ error: "No files provided." }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const saved: {
      name: string;
      url: string;
      size: number;
      type: string;
      ext: string;
    }[] = [];

    for (const file of files) {
      const ext = (file.name.split(".").pop() || "").toLowerCase();
      if (!ALLOWED_EXT.has(ext)) {
        return NextResponse.json(
          { error: `File type .${ext} is not allowed.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_SIZE) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds 50 MB.` },
          { status: 400 }
        );
      }

      const base = sanitize(file.name.replace(/\.[^.]+$/, "")) || "file";
      const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${base}.${ext}`;
      const dest = path.join(uploadsDir, unique);

      const buf = Buffer.from(await file.arrayBuffer());
      await fs.promises.writeFile(dest, buf);

      saved.push({
        name: file.name,
        url: `/uploads/${unique}`,
        size: file.size,
        type: file.type || "application/octet-stream",
        ext: ext.toUpperCase(),
      });
    }

    return NextResponse.json({ files: saved });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}