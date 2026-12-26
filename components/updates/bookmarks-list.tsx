"use client";

import Link from "next/link";
import { Bookmark, Trash2, ArrowRight } from "lucide-react";
import { useBookmarks } from "@/components/providers/bookmarks-provider";
import { UpdateCard } from "@/components/updates/update-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import type { Update } from "@/types";

export function BookmarksList({ updates }: { updates: Update[] }) {
  const { bookmarks, ready, clearBookmarks } = useBookmarks();

  if (!ready) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-2xl border border-border bg-white"
          />
        ))}
      </div>
    );
  }

  const savedUpdates = updates.filter((u) => bookmarks.includes(u.slug));

  if (savedUpdates.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No bookmarks yet"
        description="Click the bookmark icon on any update card or detail page to save it here for later."
        action={
          <Button asChild>
            <Link href="/updates">
              Browse updates <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          You have{" "}
          <span className="font-semibold text-navy">{savedUpdates.length}</span>{" "}
          saved {savedUpdates.length === 1 ? "update" : "updates"}.
        </p>
        <button
          type="button"
          onClick={clearBookmarks}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:text-rose-600"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear all
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {savedUpdates.map((u) => (
          <UpdateCard key={u.id} update={u} />
        ))}
      </div>
    </>
  );
}