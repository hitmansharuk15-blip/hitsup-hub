import Link from "next/link";
import { Edit3, Eye, Music, Plus, X } from "lucide-react";
import { getAllCategories, queryUpdates } from "@/services/updates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteUpdateButton } from "@/components/admin/delete-update-button";
import { categoryHref } from "@/lib/utils";
import { formatCompact, formatDate } from "@/lib/utils";

export const instant = false;

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminUpdatesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  const statusParam = typeof sp.status === "string" ? sp.status : undefined;
  const statusFilter =
    statusParam === "draft"
      ? "DRAFT"
      : statusParam === "published"
      ? "PUBLISHED"
      : undefined;

  const categoryFilter =
    typeof sp.category === "string" && sp.category.trim()
      ? sp.category.trim()
      : undefined;

  const [categories, allResult, publishedResult, draftResult, filteredResult] =
    await Promise.all([
      getAllCategories(),
      queryUpdates({ page: 1, pageSize: 1000, includeDrafts: true }),
      queryUpdates({ page: 1, pageSize: 1000, status: "PUBLISHED" }),
      queryUpdates({ page: 1, pageSize: 1000, status: "DRAFT" }),
      queryUpdates({
        page: 1,
        pageSize: 1000,
        includeDrafts: true,
        status: statusFilter,
        category: categoryFilter,
      }),
    ]);

  const activeCategory = categoryFilter
    ? categories.find((c) => c.slug === categoryFilter)
    : null;

  function buildUrl(next: { status?: string; category?: string }) {
    const params = new URLSearchParams();
    if (next.status) params.set("status", next.status);
    if (next.category) params.set("category", next.category);
    const qs = params.toString();
    return qs ? `/admin/updates?${qs}` : "/admin/updates";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Content</p>
          <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">
            Manage Updates
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {allResult.total} total ({publishedResult.total} published,{" "}
            {draftResult.total} drafts)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeCategory && (
            <Link
              href={`/admin/add-music?category=${activeCategory.slug}`}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 px-4 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <Music className="h-4 w-4" /> + Add Music to /{activeCategory.slug}
            </Link>
          )}

          <Button asChild>
            <Link href="/admin/updates/new">
              <Plus className="h-4 w-4" /> New Update
            </Link>
          </Button>
        </div>
      </div>

      {/* Active category filter banner */}
      {activeCategory && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-electric/30 bg-electric/5 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-navy">Filtering by category:</span>
            <Badge tone="electric">{activeCategory.name}</Badge>
            <span className="font-mono text-xs text-slate-500">
              /{activeCategory.slug}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/admin/add-music?category=${activeCategory.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:underline"
            >
              <Music className="h-3.5 w-3.5" /> Add music here
            </Link>
            <Link
              href={`/categories/${activeCategory.slug}`}
              className="text-xs font-semibold text-electric hover:underline"
            >
              View public page →
            </Link>
            <Link
              href={buildUrl({ status: statusParam })}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-navy"
            >
              <X className="h-3.5 w-3.5" /> Clear category
            </Link>
          </div>
        </div>
      )}

      {/* Status filter tabs + category pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-white p-1 shadow-card">
          <Link
            href={buildUrl({ category: categoryFilter })}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              !statusFilter
                ? "bg-navy text-white"
                : "text-slate-600 hover:text-navy"
            }`}
          >
            All ({allResult.total})
          </Link>
          <Link
            href={buildUrl({ status: "published", category: categoryFilter })}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              statusFilter === "PUBLISHED"
                ? "bg-navy text-white"
                : "text-slate-600 hover:text-navy"
            }`}
          >
            Published ({publishedResult.total})
          </Link>
          <Link
            href={buildUrl({ status: "draft", category: categoryFilter })}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              statusFilter === "DRAFT"
                ? "bg-navy text-white"
                : "text-slate-600 hover:text-navy"
            }`}
          >
            Drafts ({draftResult.total})
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={buildUrl({ status: statusParam })}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
              !categoryFilter
                ? "bg-navy text-white"
                : "border border-border bg-white text-slate-600 hover:text-navy"
            }`}
          >
            All categories
          </Link>

          {categories.map((c) => (
            <Link
              key={c.slug}
              href={buildUrl({
                status: statusParam,
                category: c.slug,
              })}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                categoryFilter === c.slug
                  ? "bg-electric text-white"
                  : "border border-border bg-white text-slate-600 hover:text-navy"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
        {filteredResult.items.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            No updates found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-ivory/60 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Update</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Views</th>
                  <th className="px-5 py-3 font-semibold">Published</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredResult.items.map((u) => {
                  const isDraft = u.status === "DRAFT";
                  const displayTitle = u.fileName
                    ? u.fileName.replace(/\.[^.]+$/, "")
                    : u.title;

                  return (
                    <tr
                      key={u.id}
                      className="border-b border-border last:border-0 hover:bg-ivory/40"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-heading text-sm font-bold text-navy">
                          {displayTitle}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                          /updates/{u.slug}
                        </p>
                      </td>

                      <td className="px-5 py-3.5">
                        {isDraft ? (
                          <Badge tone="slate">DRAFT</Badge>
                        ) : (
                          <Badge tone="emerald">PUBLISHED</Badge>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                       <Link href={categoryHref(u.categorySlug, u.categoryParentSlug)}>
                          <Badge tone="electric">{u.categoryName}</Badge>
                        </Link>
                      </td>

                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {u.contentType} {u.fileType ? `· ${u.fileType}` : ""}
                      </td>

                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                        {formatCompact(u.views)}
                      </td>

                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(u.publishedAt)}
                      </td>

                                          <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {!isDraft && (
                            <Link
                              href={`/updates/${u.slug}`}
                              target="_blank"
                              className="grid h-8 w-8 place-items-center rounded-lg border border-border text-slate-500 hover:border-electric/40 hover:text-electric"
                              aria-label="View live"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                          )}

                          <Link
                            href={`/admin/updates/${u.slug}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-semibold text-navy hover:border-electric/40 hover:text-electric"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            {isDraft ? "Edit & Publish" : "Edit"}
                          </Link>

                          <DeleteUpdateButton
                            slug={u.slug}
                            title={displayTitle}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}