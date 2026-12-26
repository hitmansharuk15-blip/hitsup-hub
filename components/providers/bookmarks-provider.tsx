"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "hitsup-hub:bookmarks";

type BookmarksContextValue = {
  bookmarks: string[];
  ready: boolean;
  isBookmarked: (slug: string) => boolean;
  toggleBookmark: (slug: string) => void;
  clearBookmarks: () => void;
};

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export function BookmarksProvider({ children }: { children: React.ReactNode }) {
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  // Load from localStorage after mount (prevents hydration mismatch)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setBookmarks(parsed.filter((x) => typeof x === "string"));
        }
      }
    } catch {
      // ignore corrupt storage
    } finally {
      setReady(true);
    }
  }, []);

  // Persist whenever bookmarks change (after ready)
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks, ready]);

  // Sync across browser tabs
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (Array.isArray(parsed)) {
          setBookmarks(parsed.filter((x) => typeof x === "string"));
        }
      } catch {
        // ignore
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleBookmark = useCallback((slug: string) => {
    setBookmarks((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }, []);

  const isBookmarked = useCallback(
    (slug: string) => bookmarks.includes(slug),
    [bookmarks]
  );

  const clearBookmarks = useCallback(() => setBookmarks([]), []);

  const value = useMemo(
    () => ({ bookmarks, ready, isBookmarked, toggleBookmark, clearBookmarks }),
    [bookmarks, ready, isBookmarked, toggleBookmark, clearBookmarks]
  );

  return (
    <BookmarksContext.Provider value={value}>
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks() {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error("useBookmarks must be used inside <BookmarksProvider>");
  }
  return ctx;
}