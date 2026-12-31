"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Download,
  ExternalLink,
  Music,
  Pause,
  Play,
} from "lucide-react";
import { cn, cleanAudioTitle, formatDate, formatTimeAgo } from "@/lib/utils";
import type { Update } from "@/types";

export type SortKey = "latest" | "popular" | "plays" | "oldest" | "az" | "za";

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function AudioPlaylist({
  updates,
  categorySlug,
  categoryPath,
  currentSort = "latest",
}: {
  updates: Update[];
  categorySlug: string;
  /** Full path for this category, e.g. /categories/music/tamil-music */
  categoryPath?: string;
  currentSort?: SortKey;
}) {
  const baseCategoryPath = categoryPath ?? `/categories/${categorySlug}`;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [localSort, setLocalSort] = useState<SortKey>(currentSort);

  const [renderedSort, setRenderedSort] = useState<SortKey>(currentSort);
  if (currentSort !== renderedSort) {
    setRenderedSort(currentSort);
    setLocalSort(currentSort);
  }

  const sortedUpdates = [...updates].sort((a, b) => {
    const titleA = cleanAudioTitle(a.fileName || a.title).toLowerCase();
    const titleB = cleanAudioTitle(b.fileName || b.title).toLowerCase();
    if (localSort === "az") return titleA.localeCompare(titleB);
    if (localSort === "za") return titleB.localeCompare(titleA);
    if (localSort === "popular" || localSort === "plays")
      return b.views - a.views;
    if (localSort === "oldest")
      return +new Date(a.publishedAt) - +new Date(b.publishedAt);
    return +new Date(b.publishedAt) - +new Date(a.publishedAt);
  });

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd = () => {
      setPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
    };
  }, []);

  async function toggleSong(update: Update) {
    const audio = audioRef.current;
    if (!audio || !update.fileUrl) return;

    if (activeSlug === update.slug) {
      if (playing) {
        audio.pause();
        setPlaying(false);
      } else {
        try {
          await audio.play();
          setPlaying(true);
        } catch {
          setPlaying(false);
        }
      }
      return;
    }

    setActiveSlug(update.slug);
    setCurrentTime(0);
    setDuration(0);
    audio.src = update.fileUrl;
    audio.load();

    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }

  function seek(val: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = val;
    setCurrentTime(val);
  }

  const activeUpdate = sortedUpdates.find((u) => u.slug === activeSlug);
  const activeTitle = activeUpdate
    ? cleanAudioTitle(activeUpdate.fileName || activeUpdate.title)
    : "";

  const progress =
    activeSlug && duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="space-y-4">
      <audio ref={audioRef} preload="metadata" />

      {/* Sort bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white px-4 py-3 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <ArrowUpDown className="h-4 w-4 text-electric" /> Sort songs
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: "latest", label: "Newest" },
              { key: "popular", label: "Most Played" },
              { key: "oldest", label: "Oldest" },
              { key: "az", label: "A → Z" },
              { key: "za", label: "Z → A" },
            ] as { key: SortKey; label: string }[]
          ).map((opt) => (
            <Link
              key={opt.key}
              href={
                opt.key === "latest"
                  ? baseCategoryPath
                  : `${baseCategoryPath}?sort=${opt.key}`
              }
              onClick={() => setLocalSort(opt.key)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                localSort === opt.key ||
                  (opt.key === "popular" && localSort === "plays")
                  ? "bg-navy text-white"
                  : "border border-border bg-white text-slate-600 hover:border-electric/40 hover:text-electric"
              )}
            >
              {opt.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Now playing bar */}
      {activeUpdate && (
        <div className="rounded-2xl border border-purple-200 bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 p-4 text-white shadow-card">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => toggleSong(activeUpdate)}
              aria-label={playing ? "Pause" : "Play"}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-purple-700 shadow-md transition-transform hover:scale-105"
            >
              {playing ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ml-0.5" />
              )}
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                Now Playing
              </p>
              <p className="truncate font-heading text-sm font-extrabold sm:text-base">
                {activeTitle}
              </p>
            </div>

            <div className="flex w-full items-center gap-2 text-xs font-mono text-white/85 sm:w-auto sm:gap-3">
              <span>{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 100}
                step={0.1}
                value={duration > 0 ? currentTime : 0}
                disabled={duration <= 0}
                onChange={(e) => seek(Number(e.target.value))}
                onInput={(e) =>
                  seek(Number((e.target as HTMLInputElement).value))
                }
                aria-label="Seek"
                className="now-playing-range flex-1 accent-white disabled:opacity-50 sm:w-48 sm:flex-none"
                style={{
                  background: `linear-gradient(to right, #ffffff ${progress}%, rgba(255,255,255,0.3) ${progress}%)`,
                  borderRadius: "9999px",
                }}
              />
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Line-by-line songs list */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
        {sortedUpdates.map((u, idx) => {
          const songName = cleanAudioTitle(u.fileName || u.title);
          const isThisActive = activeSlug === u.slug;
          const isThisPlaying = isThisActive && playing;
          const rowProgress =
            isThisActive && duration > 0 ? (currentTime / duration) * 100 : 0;

          return (
            <div
              key={u.id}
              className={cn(
                "border-b border-border p-3.5 transition-colors last:border-b-0 sm:p-4 sm:px-5",
                isThisActive ? "bg-purple-50/60" : "hover:bg-ivory/50"
              )}
            >
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <span className="hidden w-8 shrink-0 font-mono text-xs font-bold text-slate-400 sm:block">
                  {String(idx + 1).padStart(2, "0")}
                </span>

                <button
                  type="button"
                  onClick={() => toggleSong(u)}
                  aria-label={isThisPlaying ? "Pause song" : "Play song"}
                  className="group relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-sm transition-transform hover:scale-105 sm:h-14 sm:w-14"
                >
                  <Music
                    className={cn(
                      "h-5 w-5 transition-opacity sm:h-6 sm:w-6",
                      isThisPlaying ? "opacity-40" : "opacity-95"
                    )}
                  />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-white/90 text-purple-700 shadow sm:h-7 sm:w-7">
                      {isThisPlaying ? (
                        <Pause className="h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" />
                      ) : (
                        <Play className="h-3 w-3 fill-current ml-0.5 sm:h-3.5 sm:w-3.5" />
                      )}
                    </span>
                  </span>
                </button>

                <div className="min-w-0 flex-1 basis-[calc(100%-4rem)] sm:basis-auto">
                  <button
                    type="button"
                    onClick={() => toggleSong(u)}
                    className="group block max-w-full text-left"
                  >
                    <p
                      className={cn(
                        "truncate font-heading text-sm font-extrabold transition-colors sm:text-base",
                        isThisActive
                          ? "text-purple-700"
                          : "text-navy group-hover:text-electric"
                      )}
                    >
                      {songName}
                    </p>
                  </button>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="rounded-full bg-purple-600/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-700">
                      {u.fileType || "MP3"}
                    </span>
                    {u.fileSize && (
                      <span className="font-mono text-[11px]">{u.fileSize}</span>
                    )}
                    <span aria-hidden>·</span>
                    <span title={formatDate(u.publishedAt)}>
                      Updated {formatTimeAgo(u.publishedAt)}
                    </span>
                  </div>

                  {isThisActive && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="font-mono text-[10px] text-purple-700">
                        {formatTime(currentTime)}
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={duration > 0 ? duration : 100}
                        step={0.1}
                        value={duration > 0 ? currentTime : 0}
                        disabled={duration <= 0}
                        onChange={(e) => seek(Number(e.target.value))}
                        onInput={(e) =>
                          seek(Number((e.target as HTMLInputElement).value))
                        }
                        aria-label="Seek song"
                        className="flex-1 accent-purple-700 disabled:opacity-50"
                        style={{
                          background: `linear-gradient(to right, #7c3aed ${rowProgress}%, #E7EAF1 ${rowProgress}%)`,
                          borderRadius: "9999px",
                        }}
                      />
                      <span className="font-mono text-[10px] text-slate-400">
                        {formatTime(duration)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => toggleSong(u)}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors",
                      isThisPlaying
                        ? "bg-purple-700 text-white"
                        : "bg-electric text-white hover:bg-electric/90"
                    )}
                  >
                    {isThisPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" /> Play
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      window.location.href = `/api/download?slug=${encodeURIComponent(
                        u.slug
                      )}`;
                    }}
                    aria-label={`Download ${songName}`}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-white text-navy transition-colors hover:border-electric/40 hover:text-electric"
                  >
                    <Download className="h-4 w-4" />
                  </button>

                  <Link
                    href={`/updates/${u.slug}`}
                    aria-label={`Open details for ${songName}`}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-white text-navy transition-colors hover:border-electric/40 hover:text-electric"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
} 