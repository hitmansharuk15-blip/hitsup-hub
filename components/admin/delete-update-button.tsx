"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, X } from "lucide-react";

export function DeleteUpdateButton({
  slug,
  title,
  compact = false,
}: {
  slug: string;
  title: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        `/api/admin/updates?slug=${encodeURIComponent(slug)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not delete update.");
        setBusy(false);
        return;
      }

      setConfirming(false);
      router.refresh();
    } catch {
      setError("Network error while deleting.");
      setBusy(false);
    }
  }

  if (confirming) {
    return (
      <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2">
        <span className="text-xs font-semibold text-rose-700">
          Delete &ldquo;{title.slice(0, 24)}
          {title.length > 24 ? "…" : ""}&rdquo;?
        </span>

        <button
          type="button"
          disabled={busy}
          onClick={handleDelete}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {busy ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Deleting…
            </>
          ) : (
            <>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </>
          )}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setConfirming(false);
            setError("");
          }}
          className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-white text-slate-500 hover:text-navy"
          aria-label="Cancel delete"
        >
          <X className="h-4 w-4" />
        </button>

        {error && (
          <span className="w-full text-[11px] font-medium text-rose-700">
            {error}
          </span>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      aria-label={`Delete ${title}`}
      title="Delete update"
      className={
        compact
          ? "grid h-8 w-8 place-items-center rounded-lg border border-border text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          : "inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-semibold text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
      }
    >
      <Trash2 className="h-3.5 w-3.5" />
      {!compact && "Delete"}
    </button>
  );
}