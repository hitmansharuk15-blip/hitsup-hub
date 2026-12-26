import Link from "next/link";
import { TrendingUp, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCompact } from "@/lib/utils";
import type { Update } from "@/types";

export function TrendingSection({ updates }: { updates: Update[] }) {
  return (
    <section className="bg-white py-16">
      <div className="container-tight">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Hot now</p>
            <h2 className="section-title mt-1">Trending content</h2>
          </div>
          <Link
            href="/updates/trending"
            className="text-sm font-semibold text-electric hover:underline"
          >
            See all trending
          </Link>
        </div>

        <div className="grid gap-3">
          {updates.map((u, i) => (
            <Link
              key={u.id}
              href={`/updates/${u.slug}`}
              className="group flex items-center gap-5 rounded-2xl border border-border bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ivory font-heading text-lg font-extrabold text-navy">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="electric">{u.categoryName}</Badge>
                  <span className="text-xs text-slate-500">{u.contentType.toLowerCase()}</span>
                </div>
                <h3 className="mt-1 truncate font-heading text-sm font-bold text-navy group-hover:text-electric sm:text-base">
                  {u.title}
                </h3>
              </div>
              <div className="hidden items-center gap-4 text-xs text-slate-500 sm:flex">
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> {formatCompact(u.views)}
                </span>
                <TrendingUp className="h-4 w-4 text-emerald" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}