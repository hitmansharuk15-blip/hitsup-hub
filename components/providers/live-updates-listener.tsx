"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function LiveUpdatesListener() {
  const router = useRouter();
  const lastRefreshRef = useRef(0);

  useEffect(() => {
    let es: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    function connect() {
      if (cancelled) return;
      try {
        es = new EventSource("/api/live");

        es.onmessage = (ev) => {
          const msg = (ev.data || "").trim();
          // ONLY refresh for exact "update" event
          if (msg !== "update") return;

          // Debounce: at most one refresh every 2 seconds
          const now = Date.now();
          if (now - lastRefreshRef.current < 2000) return;
          lastRefreshRef.current = now;

          if (typeof document !== "undefined" && document.visibilityState === "visible") {
            router.refresh();
          }
        };

        es.onerror = () => {
          es?.close();
          if (!cancelled) {
            retry = setTimeout(connect, 5000);
          }
        };
      } catch {
        if (!cancelled) {
          retry = setTimeout(connect, 5000);
        }
      }
    }

    connect();

    return () => {
      cancelled = true;
      if (retry) clearTimeout(retry);
      es?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}