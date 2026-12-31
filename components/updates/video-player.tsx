"use client";

import { PlayCircle, Video } from "lucide-react";
import { DownloadButton } from "@/components/updates/download-button";

export function VideoPlayer({
  src,
  poster,
  title,
  fileType = "MP4",
  fileSize,
  slug,
}: {
  src: string;
  poster?: string;
  title: string;
  fileType?: string;
  fileSize?: string;
  slug: string;
}) {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-white p-4 shadow-card sm:p-6">
      {/* Header strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow">
            <Video className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
              Video · {fileType}
            </p>
            <h3 className="line-clamp-1 font-heading text-base font-extrabold text-navy">
              {title}
            </h3>
          </div>
        </div>

        {fileSize && (
          <span className="font-mono text-xs text-slate-400">{fileSize}</span>
        )}
      </div>

      {/* Native HTML5 video player */}
      <div className="relative overflow-hidden rounded-xl bg-black">
        <video
          src={src}
          poster={poster || undefined}
          controls
          playsInline
          preload="metadata"
          className="aspect-video h-full w-full bg-black"
        >
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Hint + Download */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <PlayCircle className="h-4 w-4 text-electric" />
          Tap Play to watch the video, or download it for offline viewing.
        </p>

        <DownloadButton
          slug={slug}
          fileType={fileType}
          fileSize={fileSize}
        />
      </div>
    </div>
  );
}