"use client";

import { Bookmark, Check } from "lucide-react";
import { useBookmarks } from "@/components/providers/bookmarks-provider";
import { cn } from "@/lib/utils";

export function BookmarkButton({
  slug,
  variant = "icon",
  className,
}: {
  slug: string;
  variant?: "icon" | "full";
  className?: string;
}) {
  const { isBookmarked, toggleBookmark, ready } = useBookmarks();
  const saved = ready && isBookmarked(slug);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleBookmark(slug);
  }

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={saved ? "Remove bookmark" : "Bookmark this update"}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors",
          saved
            ? "border-electric bg-electric/10 text-electric"
            : "border-border bg-white text-navy hover:border-electric/40 hover:text-electric",
          className
        )}
      >
        {saved ? (
          <>
            <Check className="h-4 w-4" /> Bookmarked
          </>
        ) : (
          <>
            <Bookmark className="h-4 w-4" /> Save
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? "Remove bookmark" : "Bookmark update"}
      title={saved ? "Remove bookmark" : "Save to bookmarks"}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-xl border backdrop-blur transition-colors",
        saved
          ? "border-electric bg-electric text-white"
          : "border-border bg-white/90 text-navy hover:border-electric/40 hover:text-electric",
        className
      )}
    >
      <Bookmark
        className="h-4 w-4"
        fill={saved ? "currentColor" : "none"}
      />
    </button>
  );
}