import type { Metadata } from "next";
import Link from "next/link";
import { Download, FileArchive, ArrowRight } from "lucide-react";
import { getAllDownloads } from "@/services/updates";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCompact } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Downloads",
  description:
    "Downloadable software, apps, documents and resources available on HITSUP HUB.",
};

const fileTypeStyles: Record<string, string> = {
  ZIP: "bg-navy/10 text-navy",
  APK: "bg-emerald/10 text-emerald",
  PDF: "bg-rose-500/10 text-rose-600",
  DOCX: "bg-electric/10 text-electric",
  MP4: "bg-amber-500/10 text-amber-700",
  PNG: "bg-violet-600/10 text-violet-700",
  JPG: "bg-violet-600/10 text-violet-700",
  WEBP: "bg-violet-600/10 text-violet-700",
};

export default async function DownloadsPage() {
  const downloads = await getAllDownloads();

  return (
    <>
      <PageHeader
        eyebrow="Resources"
        title="Downloads"
        description="Every downloadable asset available on HITSUP HUB, ranked by total downloads."
      />

      <section className="container-tight py-10 sm:py-14">
        {downloads.length === 0 ? (
          <EmptyState
            icon={FileArchive}
            title="No downloads yet"
            description="Downloads will appear here as soon as they're published."
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
            <div className="hidden border-b border-border bg-ivory/60 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:grid sm:grid-cols-12 sm:gap-4">
              <span className="col-span-6">Resource</span>
              <span className="col-span-2">Category</span>
              <span className="col-span-2">Type &amp; size</span>
              <span className="col-span-2 text-right">Downloads</span>
            </div>

            {downloads.map((d) => (
              <Link
                key={d.id}
                href={`/updates/${d.slug}`}
                className="group grid grid-cols-1 gap-3 border-b border-border p-4 transition-colors last:border-b-0 hover:bg-ivory/60 sm:grid-cols-12 sm:items-center sm:gap-4 sm:p-5"
              >
                {/* Title */}
                <div className="col-span-12 flex items-center gap-3 sm:col-span-6">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy/5 text-navy">
                    <FileArchive className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-heading text-sm font-bold text-navy group-hover:text-electric">
                      {d.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Open the update page →
                    </p>
                  </div>
                </div>

                {/* Category */}
                <div className="col-span-6 sm:col-span-2">
                  <Badge tone="electric">{d.categoryName}</Badge>
                </div>

                {/* Type & size */}
                <div className="col-span-6 flex items-center gap-2 sm:col-span-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
                      fileTypeStyles[d.fileType] ?? "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {d.fileType}
                  </span>
                  <span className="text-xs text-slate-500">{d.fileSize}</span>
                </div>

                {/* Count */}
                <div className="col-span-12 flex items-center justify-between sm:col-span-2 sm:justify-end sm:gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                    <Download className="h-4 w-4 text-electric" />
                    {formatCompact(d.downloads)}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-electric" />
                </div>
              </Link>
            ))}
          </div>
        )}

        <p className="mt-6 text-xs leading-relaxed text-slate-500">
          Downloads are delivered securely via signed URLs once an update page is
          opened. See an update for the direct download options.
        </p>
      </section>
    </>
  );
}