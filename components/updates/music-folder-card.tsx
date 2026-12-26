import Link from "next/link";
import { ArrowRight, Clock, Disc3, Music, PlayCircle } from "lucide-react";
import { cleanAudioTitle, formatTimeAgo } from "@/lib/utils";
import type { Update } from "@/types";
import { TimeAgo } from "@/components/shared/time-ago";
export function MusicFolderCard({
  folderSlug,
  folderName,
  songs,
}: {
  folderSlug: string;
  folderName: string;
  songs: Update[];
}) {
  const latest = [...songs].sort(
    (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)
  )[0];

  const updatedAgo = formatTimeAgo(latest?.publishedAt).replace(/^Updated\s+/i, "");
  const previewSongs = songs.slice(0, 4);

  return (
    <div className="overflow-hidden rounded-2xl border border-plum/25 bg-white shadow-card transition-all hover:border-plum/50 hover:shadow-card-hover">
      <div className="relative flex flex-col gap-6 bg-gradient-to-r from-ink via-navy to-plum/90 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-dark opacity-30" />

        <div className="relative flex items-start gap-4">
          <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/15 text-white backdrop-blur">
            <Music className="h-8 w-8" />
            <span className="absolute -bottom-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full bg-emerald text-white shadow ring-2 ring-ink">
              <PlayCircle className="h-3.5 w-3.5 fill-current" />
            </span>
          </span>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-plum/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-100">
                <Disc3 className="h-3 w-3" /> Music Folder
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-300">
                <Clock className="h-3.5 w-3.5 text-amber" />
                Updated <TimeAgo date={latest?.publishedAt} />
              </span>
            </div>

            <h3 className="mt-2 font-heading text-xl font-extrabold sm:text-2xl">
              {folderName}
            </h3>

            <p className="mt-1 text-sm text-slate-300">
              {songs.length} {songs.length === 1 ? "song" : "songs"} inside this
              category folder. Open to play, sort and download.
            </p>
          </div>
        </div>

        <div className="relative flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
          <Link
            href={`/categories/${folderSlug}`}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-ink transition-colors hover:bg-electric hover:text-white"
          >
            Open Folder <ArrowRight className="h-4 w-4" />
          </Link>
          {latest && (
            <p className="hidden text-xs text-slate-300 sm:block">
              Latest:{" "}
              <span className="font-semibold text-white">
                {cleanAudioTitle(latest.fileName || latest.title)}
              </span>
            </p>
          )}
        </div>
      </div>

      {previewSongs.length > 0 && (
        <div className="bg-ivory/70 px-6 py-3.5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
            <span className="font-bold uppercase tracking-wider text-slate-400">
              Tracks inside:
            </span>
            {previewSongs.map((s) => (
              <Link
                key={s.id}
                href={`/categories/${folderSlug}`}
                className="inline-flex items-center gap-1.5 font-semibold text-navy transition-colors hover:text-plum"
              >
                <PlayCircle className="h-3.5 w-3.5 text-plum" />
                {cleanAudioTitle(s.fileName || s.title)}
              </Link>
            ))}
            {songs.length > 4 && (
              <span className="font-bold text-electric">
                +{songs.length - 4} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}