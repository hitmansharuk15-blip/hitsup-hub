"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Download, Music, Loader2 } from "lucide-react";

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function AudioPlayer({
  src,
  slug,
  songName,
  subtitle,
  fileType = "MP3",
  fileSize,
}: {
  src: string;
  /** Pass the update slug so download goes through /api/download and increments the DB counter */
  slug?: string;
  songName: string;
  subtitle?: string;
  fileType?: string;
  fileSize?: string;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd = () => setPlaying(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
    };
  }, []);

  async function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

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
  }

  function seek(value: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  }

  function handleDownload() {
    if (slug) {
      // Server route: increments download count + forces attachment download
      setDownloading(true);
      window.location.href = `/api/download?slug=${encodeURIComponent(slug)}`;
      setTimeout(() => setDownloading(false), 1500);
      return;
    }

    // Fallback (no slug): open in new tab (browser decides play/download)
    window.open(src, "_blank", "noopener,noreferrer");
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-white p-4 shadow-card sm:p-6">
      <audio ref={audioRef} src={src} preload="metadata" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Music Logo */}
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-card sm:h-16 sm:w-16">
          <Music
            className={`h-6 w-6 sm:h-7 sm:w-7 ${
              playing ? "animate-pulse" : ""
            }`}
          />
          <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-emerald text-white shadow">
            <Play className="h-3 w-3 fill-current" />
          </span>
        </div>

        {/* Song info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-electric/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-electric">
              Music Logo · {fileType}
            </span>
            {fileSize && (
              <span className="font-mono text-[11px] text-slate-400">
                {fileSize}
              </span>
            )}
          </div>
          <h3 className="mt-1 truncate font-heading text-base font-extrabold text-navy sm:text-lg">
            {songName}
          </h3>
          {subtitle && (
            <p className="truncate text-xs text-slate-500">{subtitle}</p>
          )}
        </div>

        {/* Play/Pause + Download */}
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause song" : "Play song"}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-electric px-5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-electric/90 sm:h-12 sm:flex-none"
          >
            {playing ? (
              <>
                <Pause className="h-5 w-5 fill-current" /> Pause
              </>
            ) : (
              <>
                <Play className="h-5 w-5 fill-current" /> Play
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            aria-label="Download song"
            title="Direct Download"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-white text-navy transition-colors hover:border-electric/40 hover:text-electric disabled:opacity-60 sm:h-12 sm:w-12"
          >
            {downloading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Download className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4 sm:mt-5">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 100}
          step={0.1}
          value={duration > 0 ? currentTime : 0}
          onChange={(e) => seek(Number(e.target.value))}
          onInput={(e) =>
            seek(Number((e.target as HTMLInputElement).value))
          }
          aria-label="Audio progress"
          className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-full accent-electric"
          style={{
            background: `linear-gradient(to right, #3563F5 ${progress}%, #E7EAF1 ${progress}%)`,
          }}
        />
      </div>
    </div>
  );
}