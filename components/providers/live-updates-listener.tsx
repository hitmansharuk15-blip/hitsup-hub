"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function LiveUpdatesListener() {
  const router = useRouter();
  const lastRefreshRef = useRef(0);

  useEffect(() => {
    const isVercel =
      typeof window !== "undefined" &&
      (window.location.hostname.endsWith(".vercel.app") ||
        process.env.NEXT_PUBLIC_VERCEL_ENV === "production");

    /*
     * On Vercel serverless functions cannot hold a long-lived SSE stream
     * (they time out after 300s). Use lightweight polling instead.
     */
    if (isVercel) {
      const interval = setInterval(() => {
        if (document.visibilityState === "visible") {
          const now = Date.now();
          if (now - lastRefreshRef.current < 15000) return;
          lastRefreshRef.current = now;
          router.refresh();
        }
      }, 15000);

      return () => clearInterval(interval);
    }

    /*
     * Local / persistent server: use SSE for instant refresh.
     */
    let es: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    function connect() {
      if (cancelled) return;

      try {
        es = new EventSource("/api/live");

        es.onmessage = (ev) => {
          const msg = (ev.data || "").trim();
          if (msg !== "update") return;

          const now = Date.now();
          if (now - lastRefreshRef.current < 2000) return;
          lastRefreshRef.current = now;

          if (
            typeof document !== "undefined" &&
            document.visibilityState === "visible"
          ) {
            router.refresh();
          }
        };

        es.onerror = () => {
          es?.close();
          if (!cancelled) retry = setTimeout(connect, 5000);
        };
      } catch {
        if (!cancelled) retry = setTimeout(connect, 5000);
      }
    }

    connect();

    return () => {
      cancelled = true;
      if (retry) clearTimeout(retry);
      es?.close();
    };
  }, [router]);

  return null;
}