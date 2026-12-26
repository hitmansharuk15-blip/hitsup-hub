import type { Metadata } from "next";
import Link from "next/link";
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
  const categories = await getAllCategories();

  return (
    <>
      <PageHeader
        eyebrow="Browse"
        title="Categories"
        description="Pick a topic or folder and dive into the updates inside it."
      />

      <section className="container-tight py-12 sm:py-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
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

            return (
              <Link
                key={c.id}
                href={`/categories/${c.slug}`}
                className="group rounded-2xl border border-border bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-electric/40 hover:shadow-card-hover"
              >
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

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                  <span className="font-semibold uppercase tracking-wider text-slate-400">
                    {c.updateCount} {isMusic ? "songs" : "updates"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-electric" />
                    Updated {updatedAgo}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}