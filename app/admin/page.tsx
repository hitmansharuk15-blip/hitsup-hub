import Link from "next/link";
import {
  ArrowRight,
  Download,
  Eye,
  FileText,
  Plus,
  Users,
} from "lucide-react";
import {
  getAllDownloads,
  getLatestUpdates,
  getPopularCategories,
  queryUpdates,
} from "@/services/updates";
import { listUsers } from "@/lib/auth/store";
import { Badge } from "@/components/ui/badge";
import { formatCompact, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function AdminOverviewPage() {
  const [allUpdates, publishedUpdates, draftUpdates, categories, users, latest] =
    await Promise.all([
      queryUpdates({ page: 1, pageSize: 100, includeDrafts: true }),
      queryUpdates({ page: 1, pageSize: 100, status: "PUBLISHED" }),
      queryUpdates({ page: 1, pageSize: 100, status: "DRAFT" }),
      getPopularCategories(),
      Promise.resolve(listUsers()),
      getLatestUpdates(5),
    ]);

  const totalUpdates = allUpdates.total;
  const totalPublished = publishedUpdates.total;
  const totalDrafts = draftUpdates.total;
  const totalViews = allUpdates.items.reduce((s, u) => s + u.views, 0);
  const totalDownloads = allUpdates.items.reduce((s, u) => s + u.downloads, 0);
  const maxCategoryCount = Math.max(...categories.map((c) => c.updateCount), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time summary of HITSUP HUB content and engagement.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/updates/new">
            <Plus className="h-4 w-4" /> Create New Update
          </Link>
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Updates" value={String(totalUpdates)} icon={FileText} />
        <StatCard label="Published" value={String(totalPublished)} icon={FileText} accent="emerald" />
        <StatCard label="Drafts" value={String(totalDrafts)} icon={FileText} accent="slate" />
        <StatCard label="Total Users" value={String(users.length)} icon={Users} />
        <StatCard label="Total Views" value={formatCompact(totalViews)} icon={Eye} />
        <StatCard label="Total Downloads" value={formatCompact(totalDownloads)} icon={Download} accent="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-navy">
              Popular Categories
            </h2>
            <Link
              href="/admin/categories"
              className="text-xs font-semibold text-electric hover:underline"
            >
              Manage →
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {categories.map((c) => {
              const pct = Math.round((c.updateCount / maxCategoryCount) * 100);
              return (
                <div key={c.id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold text-navy">{c.name}</span>
                    <span className="font-mono text-xs text-slate-500">
                      {c.updateCount} updates
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory">
                    <div
                      className="h-full rounded-full bg-electric"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <h2 className="font-heading text-base font-bold text-navy">
            Recent Activity
          </h2>
          <ul className="mt-4 space-y-3.5 text-sm">
            {latest.slice(0, 5).map((u) => (
              <li key={u.id} className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-electric" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-navy">{u.title}</p>
                  <p className="text-xs text-slate-500">
                    {u.categoryName} · {formatDate(u.publishedAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent uploads */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-navy">
            Recent Updates &amp; Drafts
          </h2>
          <Link
            href="/admin/updates"
            className="inline-flex items-center gap-1 text-xs font-semibold text-electric hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wider text-slate-500">
                <th className="pb-3 pr-4 font-semibold">Title</th>
                <th className="pb-3 pr-4 font-semibold">Status</th>
                <th className="pb-3 pr-4 font-semibold">Category</th>
                <th className="pb-3 pr-4 font-semibold">Views</th>
                <th className="pb-3 font-semibold">Published</th>
              </tr>
            </thead>
            <tbody>
              {allUpdates.items.slice(0, 8).map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0">
                  <td className="py-3 pr-4">
                    <Link
                      href={`/admin/updates/${u.slug}`}
                      className="font-semibold text-navy hover:text-electric"
                    >
                      {u.title}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">
                    {u.status === "DRAFT" ? (
                      <Badge tone="slate">DRAFT</Badge>
                    ) : (
                      <Badge tone="emerald">PUBLISHED</Badge>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge tone="electric">{u.categoryName}</Badge>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                    {formatCompact(u.views)}
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {formatDate(u.publishedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent = "electric",
}: {
  label: string;
  value: string;
  icon: typeof FileText;
  accent?: "electric" | "emerald" | "slate";
}) {
  const iconBg =
    accent === "emerald"
      ? "bg-emerald/10 text-emerald"
      : accent === "slate"
      ? "bg-slate-100 text-slate-600"
      : "bg-electric/10 text-electric";

  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${iconBg}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 font-heading text-2xl font-extrabold tracking-tight text-navy">
        {value}
      </p>
    </div>
  );
}