import Link from "next/link";
import { Download, FileArchive } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCompact } from "@/lib/utils";
import type { DownloadItem } from "@/types";

export function PopularDownloads({ items }: { items: DownloadItem[] }) {
  return (
    <section className="bg-white py-16">
      <div className="container-tight">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Resources</p>
            <h2 className="section-title mt-1">Popular downloads</h2>
          </div>
          <Link
            href="/downloads"
            className="text-sm font-semibold text-electric hover:underline"
          >
            All downloads
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
          {items.map((d) => (
            <Link
              key={d.id}
              href={`/updates/${d.slug}`}
              className="group flex items-center gap-4 border-b border-border p-4 transition-colors last:border-b-0 hover:bg-ivory/60 sm:p-5"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy/5 text-navy">
                <FileArchive className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-heading text-sm font-bold text-navy group-hover:text-electric">
                  {d.title}
                </h3>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <Badge tone="slate">{d.fileType}</Badge>
                  <span>{d.fileSize}</span>
                  <span aria-hidden>·</span>
                  <span>{d.categoryName}</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                <Download className="h-4 w-4 text-electric" />
                {formatCompact(d.downloads)}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}