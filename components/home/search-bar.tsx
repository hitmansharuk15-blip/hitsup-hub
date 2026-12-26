"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  }

  return (
    <form
      onSubmit={submit}
      className={`flex items-center gap-2 rounded-2xl border border-border bg-white p-2 shadow-card ${
        compact ? "" : "sm:p-2.5"
      }`}
    >
      <Search className="ml-2 h-5 w-5 shrink-0 text-slate-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search updates, apps, tutorials…"
        className="h-10 flex-1 bg-transparent px-1 text-sm text-navy placeholder:text-slate-400 focus:outline-none"
      />
      <button
        type="submit"
        className="h-10 rounded-xl bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-navy/90"
      >
        Search
      </button>
    </form>
  );
}