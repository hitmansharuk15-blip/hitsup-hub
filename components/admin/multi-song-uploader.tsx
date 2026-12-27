"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, Music, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cleanAudioTitle } from "@/lib/utils";
import type { Category } from "@/types";

interface PendingSong {
  id: string;
  file: File;
  title: string;
  previewUrl: string;
}

export function MultiSongUploader({
  categories,
  defaultCategory,
}: {
  categories: Category[];
  defaultCategory?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const fallbackCat =
    categories.find((c) => c.slug === "music")?.slug ??
    categories[0]?.slug ??
    "music";

  const initialCat =
    defaultCategory && categories.some((c) => c.slug === defaultCategory)
      ? defaultCategory
      : fallbackCat;

  const [categorySlug, setCategorySlug] = useState(initialCat);
  const [songs, setSongs] = useState<PendingSong[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function addFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((f) =>
      /\.(mp3|wav|m4a|ogg)$/i.test(f.name)
    );
    if (files.length === 0) {
      setError("Please select MP3, WAV, M4A or OGG audio files.");
      return;
    }
    setError("");
    setSuccess("");

    const next: PendingSong[] = files.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      title: cleanAudioTitle(file.name),
      previewUrl: URL.createObjectURL(file),
    }));

    setSongs((prev) => [...prev, ...next]);
  }

  function removeSong(id: string) {
    setSongs((prev) => {
      const target = prev.find((s) => s.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((s) => s.id !== id);
    });
  }

  async function uploadOneFile(file: File) {
    const metaRes = await fetch(
      `/api/upload-url?fileName=${encodeURIComponent(file.name)}`
    );
    const meta = await metaRes.json();
    if (!metaRes.ok) {
      throw new Error(meta.error || "Could not get upload URL");
    }

    const putRes = await fetch(meta.signedUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        "x-upsert": "true",
      },
      body: file,
    });

    if (!putRes.ok) {
      throw new Error(`Supabase upload failed (${putRes.status})`);
    }

    const ext = (file.name.split(".").pop() || "").toLowerCase();
    return {
      name: file.name,
      url: meta.publicUrl,
      size: file.size,
      type: file.type || "application/octet-stream",
      ext: ext.toUpperCase(),
    };
  }

  async function uploadAll() {
    if (songs.length === 0) {
      setError("Add at least one song first.");
      return;
    }
    setError("");
    setSuccess("");
    setUploading(true);

    try {
      const uploadedFiles: {
        name: string;
        url: string;
        size: number;
        type: string;
        ext: string;
      }[] = [];

      for (const s of songs) {
        const uploaded = await uploadOneFile(s.file);
        uploadedFiles.push(uploaded);
      }

      const payloadSongs = uploadedFiles.map((uf, idx) => {
        const pending = songs[idx];
        const sizeMB = Math.max(1, Math.round(uf.size / 1024 / 1024));
        return {
          title: pending?.title?.trim() || cleanAudioTitle(uf.name),
          fileName: pending?.title?.trim()
            ? `${pending.title.trim()}.${uf.ext.toLowerCase()}`
            : uf.name,
          fileUrl: uf.url,
          fileType: uf.ext,
          fileSize: `${sizeMB} MB`,
          excerpt: `${pending?.title?.trim() || cleanAudioTitle(uf.name)} — audio track`,
          featured: false,
          trending: false,
        };
      });

      const bulkRes = await fetch("/api/admin/updates/bulk-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug,
          songs: payloadSongs,
        }),
      });
      const bulkData = await bulkRes.json();

      if (!bulkRes.ok) {
        throw new Error(bulkData.error || "Could not save songs.");
      }

      songs.forEach((s) => URL.revokeObjectURL(s.previewUrl));
      setSongs([]);
      setSuccess(
        `Added ${bulkData.count} song${bulkData.count === 1 ? "" : "s"} to "/${categorySlug}" successfully!`
      );
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Upload failed. Check connection and try again."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-purple-200 bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 font-heading text-lg font-bold text-navy">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white">
              <Music className="h-4 w-4" />
            </span>
            Multi-Song Upload (Music Folder)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select 1 or more MP3 files to upload into a music category — added
            line by line with play &amp; download options.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Target Folder
          </span>
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="h-10 rounded-xl border border-border bg-white px-3 text-base font-semibold text-navy focus:border-electric focus:outline-none sm:text-sm"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} (/{c.slug})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald/30 bg-emerald/5 px-3.5 py-2.5 text-xs font-semibold text-emerald">
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4" /> {success}
          </span>
          <div className="flex items-center gap-3">
            <Link
              href={`/categories/${categorySlug}`}
              className="inline-flex items-center gap-1 underline hover:text-emerald/80"
            >
              Open Music Folder <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/admin/updates?category=${categorySlug}`}
              className="underline hover:text-emerald/80"
            >
              Manage in Admin
            </Link>
          </div>
        </div>
      )}

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
        }}
        className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-purple-300 bg-purple-50/40 px-6 py-8 text-center"
      >
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-purple-600/10 text-purple-700">
          <UploadCloud className="h-6 w-6" />
        </span>
        <p className="mt-3 font-heading text-sm font-bold text-navy">
          Drag &amp; drop multiple MP3 songs here
        </p>
        <p className="mt-1 text-xs text-slate-500">
          MP3, WAV, M4A, OGG · upload as many songs as you want
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".mp3,.wav,.m4a,.ogg,audio/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4 border-purple-300 text-purple-700 hover:bg-purple-50"
          onClick={() => inputRef.current?.click()}
        >
          Choose MP3 files
        </Button>
      </div>

      {songs.length > 0 && (
        <div className="mt-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Songs ready to add ({songs.length})
          </p>

          {songs.map((song, index) => (
            <div
              key={song.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-ivory/40 p-3 sm:flex-row sm:items-center"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 font-mono text-xs font-bold text-white">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0 flex-1">
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Song Name (editable)
                </label>
                <Input
                  value={song.title}
                  onChange={(e) =>
                    setSongs((prev) =>
                      prev.map((s) =>
                        s.id === song.id ? { ...s, title: e.target.value } : s
                      )
                    )
                  }
                  placeholder="Enter song name"
                  className="mt-1 h-9 text-sm font-semibold"
                />
              </div>

              <audio
                src={song.previewUrl}
                controls
                className="h-9 w-full sm:w-56"
              />

              <button
                type="button"
                onClick={() => removeSong(song.id)}
                aria-label="Remove song"
                className="grid h-9 w-9 shrink-0 place-items-center self-end rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:self-center"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <Button
            type="button"
            disabled={uploading}
            onClick={uploadAll}
            size="lg"
            className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 text-white hover:opacity-95"
          >
            <Music className="h-4 w-4" />
            {uploading
              ? "Uploading songs…"
              : `Upload & Publish ${songs.length} Song${songs.length === 1 ? "" : "s"} to /${categorySlug}`}
          </Button>
        </div>
      )}
    </div>
  );
}