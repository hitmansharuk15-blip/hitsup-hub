
import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Edit3,
  Eye,
  Music,
  Plus,
} from "lucide-react";

import {
  getAllCategories,
  queryUpdates,
} from "@/services/updates";

import { MultiSongUploader } from "@/components/admin/multi-song-uploader";
import { Badge } from "@/components/ui/badge";

import {
  categoryHref,
  cleanAudioTitle,
  formatTimeAgo,
} from "@/lib/utils";

export const instant = false;

type SearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

export default function AdminAddMusicPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-white" />
      }
    >
      <AddMusicContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AddMusicContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  const requestedCat =
    typeof sp.category === "string" && sp.category.trim()
      ? sp.category.trim()
      : "music";

  const categories = await getAllCategories();

  const activeCategory =
    categories.find((c) => c.slug === requestedCat) ??
    categories.find((c) => c.slug === "music") ??
    categories[0];

  // Determine active category slug
  const catSlug = activeCategory?.slug ?? "music";

  // Generate correct category folder URL
  const folderHref = categoryHref(
    catSlug,
    activeCategory?.parentSlug
  );

  const existing = await queryUpdates({
    category: catSlug,
    page: 1,
    pageSize: 200,
    includeDrafts: true,
    sort: "latest",
  });

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Music Folder</p>

          <h1 className="mt-1 inline-flex items-center gap-2.5 font-heading text-2xl font-extrabold text-navy">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-sm">
              <Music className="h-5 w-5" />
            </span>

            Add Music to /{catSlug}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Upload multiple MP3 / WAV / M4A / OGG files at once.
            Each song appears line-by-line in the{" "}
            <span className="font-semibold text-navy">
              {activeCategory?.name}
            </span>{" "}
            folder with play, sort and download options.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <Link
            href={`/admin/updates?category=${catSlug}`}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-navy hover:border-electric/40 hover:text-electric"
          >
            <Edit3 className="h-4 w-4" />
            Manage Songs
          </Link>

          {/* Correct category folder link */}
          <Link
            href={folderHref}
            target="_blank"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-white hover:bg-navy/90"
          >
            Open Music Folder
            <ArrowRight className="h-4 w-4" />
          </Link>

        </div>
      </div>

      {/* Multiple Song Upload */}
      <MultiSongUploader
        categories={categories}
        defaultCategory={catSlug}
      />

      {/* Existing Songs */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-card">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="font-heading text-base font-bold text-navy">
              Songs already inside /{catSlug} ({existing.total})
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Click Edit to rename or update details, or Play to listen on the public page.
            </p>
          </div>

          <Link
            href="/admin/updates/new"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            Or create a normal update
          </Link>

        </div>

        {existing.items.length === 0 ? (

          <p className="mt-5 rounded-xl border border-dashed border-border bg-ivory/50 p-6 text-center text-sm text-slate-500">
            No songs in /{catSlug} yet — upload your first MP3 files above.
          </p>

        ) : (

          <div className="mt-4 divide-y divide-border">

            {existing.items.map((song, idx) => {

              const songName = cleanAudioTitle(
                song.fileName || song.title
              );

              return (
                <div
                  key={song.id}
                  className="flex flex-wrap items-center gap-3 py-3.5"
                >

                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 font-mono text-xs font-bold text-white">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">

                    <p className="truncate font-heading text-sm font-bold text-navy">
                      {songName}
                    </p>

                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">

                      <Badge tone="electric">
                        {song.categoryName}
                      </Badge>

                      <span className="font-mono text-[11px] text-purple-700">
                        {song.fileType || "MP3"}
                      </span>

                      {song.fileSize && (
                        <span className="font-mono text-[11px]">
                          {song.fileSize}
                        </span>
                      )}

                      <span>
                        · Updated {formatTimeAgo(song.publishedAt)}
                      </span>

                    </div>
                  </div>

                  <div className="flex items-center gap-2">

                    {song.status === "DRAFT" ? (
                      <Badge tone="slate">DRAFT</Badge>
                    ) : (
                      <Badge tone="emerald">PUBLISHED</Badge>
                    )}

                    {/* View / Play */}
                    <Link
                      href={`/updates/${song.slug}`}
                      target="_blank"
                      className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-white text-slate-600 hover:border-electric/40 hover:text-electric"
                      title="Play on public page"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>

                    {/* Edit Song */}
                    <Link
                      href={`/admin/updates/${song.slug}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-navy hover:border-electric/40 hover:text-electric"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>

                  </div>
                </div>
              );
            })}

          </div>
        )}

      </div>
    </div>
  );
}
