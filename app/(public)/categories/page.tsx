import type { Metadata } from "next";
import Link from "next/link";
import { categoryHref } from "@/lib/utils";
import {
  ArrowRight,
  Clock,
  Cpu,
  AppWindow,
  Smartphone,
  Gamepad2,
  GraduationCap,
  PlayCircle,
  Folder,
  Music,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { getAllCategories } from "@/services/updates";
import { PageHeader } from "@/components/shared/page-header";
import { formatTimeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse HITSUP HUB by topic — technology, software, apps, gaming, education, music and more.",
};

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

export default async function CategoriesPage() {
  const allCategories = await getAllCategories();
  const topCategories = allCategories.filter((c) => !c.parentSlug);

  return (
    <>
      <PageHeader
        eyebrow="Browse"
        title="Categories"
        description="Pick a topic or music folder and dive into the updates inside it."
      />

      <section className="container-tight py-12 sm:py-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topCategories.map((c) => {
            const isMusic =
              c.slug === "music" ||
              c.slug === "songs" ||
              c.slug === "audio" ||
              c.name.toLowerCase().includes("music") ||
              c.icon === "Music";

            const Icon = isMusic ? Music : icons[c.icon] ?? Folder;
            const updatedAgo = c.latestUpdatedAt
              ? formatTimeAgo(c.latestUpdatedAt)
              : "Recently";
            const subfolders = c.children ?? [];

            return (
              <div
                key={c.id}
                className="group flex flex-col rounded-2xl border border-border bg-white shadow-card transition-all hover:-translate-y-0.5 hover:border-electric/40 hover:shadow-card-hover"
              >
                {/* Main card link */}
                <Link href={`/categories/${c.slug}`} className="block p-6 pb-4">
                  <div className="flex items-start justify-between">
                    <span
                      className={`grid h-12 w-12 place-items-center rounded-xl transition-colors ${
                        isMusic
                          ? "bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white"
                          : "bg-ivory text-navy group-hover:bg-electric/10 group-hover:text-electric"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-electric" />
                  </div>

                  <h3 className="mt-4 font-heading text-lg font-bold text-navy">
                    {c.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    {c.description}
                  </p>
                </Link>

                {/* Sub-folders inside the Music card */}
                {subfolders.length > 0 && (
                  <div className="px-6 pb-4">
                    <p className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-700">
                      <Layers className="h-3 w-3" /> Sub-folders (
                      {subfolders.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {subfolders.map((sub) => (
                       <Link
  key={sub.slug}
  href={categoryHref(sub.slug, sub.parentSlug ?? c.slug)}
                          className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-700 transition-colors hover:bg-purple-100"
                        >
                          ↳ {sub.name} ({sub.updateCount})
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer stats */}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border px-6 py-3 text-xs">
                  <span className="font-semibold uppercase tracking-wider text-slate-400">
                    {c.updateCount} {isMusic ? "songs" : "updates"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-electric" />
                    Updated {updatedAgo}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}