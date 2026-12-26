import { queryUpdates } from "@/services/updates";
import { formatCompact } from "@/lib/utils";

export const instant = false;

export default async function AdminAnalyticsPage() {
  const result = await queryUpdates({ page: 1, pageSize: 100 });
  const views = result.items.reduce((s, u) => s + u.views, 0);
  const downloads = result.items.reduce((s, u) => s + u.downloads, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Insights</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">Aggregated views and downloads.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Views</p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-navy">{formatCompact(views)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Downloads</p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-navy">{formatCompact(downloads)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Avg Downloads / Update</p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-navy">
            {result.total ? Math.round(downloads / result.total) : 0}
          </p>
        </div>
      </div>
    </div>
  );
}