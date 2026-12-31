"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { formatCompact } from "@/lib/utils";

export function LiveViews({
  slug,
  initialViews,
}: {
  slug: string;
  initialViews: number;
}) {
  const router = useRouter();
  const [views, setViews] = useState<number>(initialViews);
  const trackedRef = useRef(false);

  useEffect(() => {
    // Prevent React StrictMode / double-effect from tracking twice
    if (trackedRef.current) return;
    trackedRef.current = true;

    const key = `viewed:${slug}`;

    // Add +1 view once per browser session for this update
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");

      fetch("/api/views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
        keepalive: true,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.views === "number") {
            setViews(data.views);
            // Also refresh server components so cards/lists stay in sync
            router.refresh();
          }
        })
        .catch(() => {});
    }

    // Real-time polling: fetch latest views every 5 seconds
    const interval = setInterval(() => {
      if (document.visibilityState !== "visible") return;

      fetch(`/api/views?slug=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.views === "number") {
            setViews(data.views);
          }
        })
        .catch(() => {});
    }, 5000);

    return () => clearInterval(interval);
  }, [slug, router]);

  return (
    <span className="inline-flex items-center gap-1.5">
      <Eye className="h-4 w-4" /> {formatCompact(views)} views
    </span>
  );
}