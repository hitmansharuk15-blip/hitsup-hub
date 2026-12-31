import Link from "next/link";
import { categoryHref } from "@/lib/utils";
import {
  ArrowRight,
  Cpu,
  AppWindow,
  Smartphone,
  Gamepad2,
  GraduationCap,
  PlayCircle,
  Folder,
  Music,
  Eye,
  Plus,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { getAllCategories, queryUpdates } from "@/services/updates";
import { Badge } from "@/components/ui/badge";
import { AddSubfolderForm } from "@/components/admin/add-subfolder-form";

export const instant = false;

const icons: Record<string, LucideIcon> = {
  Cpu,
  AppWindow,
  Smartphone,
  Gamepad2,
  GraduationCap,
  PlayCircle,
  Folder,
  Music,
};

export default async function AdminCategoriesPage() {
  const [categories, allUpdatesResult] = await Promise.all([
    getAllCategories(),
    queryUpdates({ page: 1, pageSize: 1000, includeDrafts: true }),
  ]);

  const allUpdates = allUpdatesResult.items;
  const topCategories = categories.filter((c) => !c.parentSlug);

  const statsBySlug = new Map<
    string,
    { total: number; published: number; drafts: number; audio: number }
  >();

  for (const c of categories) {
    statsBySlug.set(c.slug, { total: 0, published: 0, drafts: 0, audio: 0 });
  }

  for (const u of allUpdates) {
    const entry = statsBySlug.get(u.categorySlug) ?? {
      total: 0,
      published: 0,
      drafts: 0,
      audio: 0,
    };
    entry.total += 1;
    if (u.status === "DRAFT") entry.drafts += 1;
    else entry.published += 1;
    if (
      String(u.contentType).toUpperCase().includes("AUDIO") ||
      ["MP3", "WAV", "M4A", "OGG"].includes((u.fileType || "").toUpperCase())
    ) {
      entry.audio += 1;
    }
    statsBySlug.set(u.categorySlug, entry);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Taxonomy</p>
          <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">
            Manage Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {topCategories.length} main categories with music sub-folders nested
            inside Music. Click <span className="font-semibold text-purple-700">+ Add Music</span>{" "}
            to upload songs directly, or click any category to open its public page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/add-music?category=music"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 px-4 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
          >
            <Music className="h-4 w-4" /> + Add Music
          </Link>
          <Link
            href="/admin/updates/new"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-electric px-4 text-sm font-semibold text-white transition-colors hover:bg-electric/90"
          >
            <Plus className="h-4 w-4" /> Create New Update
          </Link>
        </div>
      </div>

      {/* Add custom music sub-folder */}
      <AddSubfolderForm />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topCategories.map((c) => {
          const isMusic =
            c.slug === "music" ||
            c.slug === "songs" ||
            c.slug === "audio" ||
            c.name.toLowerCase().includes("music") ||
            c.name.toLowerCase().includes("song") ||
            c.icon === "Music";

          const Icon = isMusic ? Music : icons[c.icon] ?? Folder;
          const stats = statsBySlug.get(c.slug) ?? {
            total: 0,
            published: 0,
            drafts: 0,
            audio: 0,
          };

          const displayTotal = stats.total > 0 ? stats.total : c.updateCount;
          const subfolders = c.children ?? [];
          const categoryUrl = categoryHref(c.slug, c.parentSlug);

          return (
            <div
              key={c.id}
              className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover ${
                isMusic
                  ? "border-purple-300/70 hover:border-purple-500"
                  : "border-border hover:border-electric/40"
              }`}
            >
              {/* Main clickable card → public category page */}
              <Link href={categoryUrl} className="block">
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-xl transition-colors ${
                      isMusic
                        ? "bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white"
                        : "bg-ivory text-navy group-hover:bg-electric/10 group-hover:text-electric"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>

                  <Badge tone={isMusic ? "navy" : "electric"}>
                    {displayTotal} {displayTotal === 1 ? "update" : "updates"}
                  </Badge>
                </div>

                <h2
                  className={`mt-4 font-heading text-base font-bold ${
                    isMusic
                      ? "text-purple-700"
                      : "text-navy group-hover:text-electric"
                  }`}
                >
                  {c.name}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
                  {c.description}
                </p>
              </Link>

              {/* Sub-folders list inside Music card */}
              {subfolders.length > 0 && (
                <div className="mt-3 rounded-xl border border-purple-100 bg-purple-50/50 p-3">
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-700">
                    <Layers className="h-3 w-3" /> Sub-folders
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {subfolders.map((sub) => {
                      const subStats = statsBySlug.get(sub.slug) ?? {
                        total: 0,
                        published: 0,
                        drafts: 0,
                        audio: 0,
                      };
                      const subUrl = categoryHref(sub.slug, sub.parentSlug ?? c.slug);
                      return (
                        <Link
                          key={sub.slug}
                          href={subUrl}
                          className="rounded-full border border-purple-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-purple-700 hover:bg-purple-100"
                          title={`Open ${sub.name}`}
                        >
                          ↳ {sub.name} ({subStats.total})
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stats + actions */}
              <div className="mt-4 border-t border-border pt-3.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span className="rounded-full bg-emerald/10 px-2 py-0.5 font-semibold text-emerald">
                    {stats.published} published
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                    {stats.drafts} drafts
                  </span>
                  {isMusic && (
                    <span className="rounded-full bg-purple-600/10 px-2 py-0.5 font-semibold text-purple-700">
                      {stats.audio} songs
                    </span>
                  )}
                </div>

                {/* Primary Add Music button on the music card */}
                {isMusic && (
                  <Link
                    href={`/admin/add-music?category=${c.slug}`}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95"
                  >
                    <Plus className="h-3.5 w-3.5" /> + Add Music to /{c.slug}
                  </Link>
                )}

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    {categoryUrl}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/updates?category=${c.slug}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-navy transition-colors hover:border-electric/40 hover:text-electric"
                    >
                      <Eye className="h-3 w-3" /> Manage
                    </Link>
                    <Link
                      href={categoryUrl}
                      className="inline-flex items-center gap-1 rounded-lg bg-navy px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-navy/90"
                    >
                      Open <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}