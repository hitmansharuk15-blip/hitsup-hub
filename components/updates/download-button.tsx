"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function DownloadButton({
  slug,
  fileType,
  fileSize,
  className,
  compact = false,
}: {
  slug: string;
  fileType?: string;
  fileSize?: string;
  className?: string;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);

  function handleDownload() {
    setBusy(true);
    // /api/download increments count atomically and redirects to file with attachment header
    window.location.href = `/api/download?slug=${encodeURIComponent(slug)}`;
    setTimeout(() => setBusy(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={busy}
      className={cn(
        compact
          ? "inline-flex h-9 items-center gap-1.5 rounded-xl bg-electric px-3 text-xs font-bold text-white hover:bg-electric/90 disabled:opacity-60"
          : "inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-electric/90 disabled:opacity-60",
        className
      )}
    >
      {busy ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" /> Downloading…
        </>
      ) : (
        <>
          <Download className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
          {compact ? "Download" : `Direct Download ${fileType || "File"}${fileSize ? ` (${fileSize})` : ""}`}
        </>
      )}
    </button>
  );
}