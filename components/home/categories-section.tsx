import Link from "next/link";
import {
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
import type { Category } from "@/types";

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

const tileAccents = [
  "bg-electric/10 text-electric",
  "bg-plum/10 text-plum",
  "bg-emerald/10 text-emerald",
  "bg-coral/10 text-coral",
  "bg-amber/10 text-amber-700",
  "bg-indigo/10 text-indigo",
];

export function CategoriesSection({ categories }: { categories: Category[] }) {
  const topCategories = categories.filter((c) => !c.parentSlug);

  return (
    <section className="bg-paper py-16">
      <div className="container-tight">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Browse</p>
            <h2 className="section-title mt-1">Popular categories</h2>
          </div>
          <Link
            href="/categories"
            className="text-sm font-semibold text-electric hover:underline"
          >
            All categories →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {topCategories.map((c, idx) => {
            const isMusic =
              c.slug === "music" ||
              c.slug === "songs" ||
              c.slug === "audio" ||
              c.name.toLowerCase().includes("music");
            const Icon = isMusic ? Music : icons[c.icon] ?? Folder;
            const accent = isMusic
              ? "bg-plum/10 text-plum"
              : tileAccents[idx % tileAccents.length];

            return (
              <Link
                key={c.id}
                href={`/categories/${c.slug}`}
                className="group flex flex-col items-start rounded-2xl border border-border bg-white p-5 shadow-card transition-all hover:-translate-y-1 hover:border-electric/40 hover:shadow-card-hover"
              >
                <span
                  className={`grid h-11 w-11 place-items-center rounded-xl transition-transform group-hover:scale-105 ${accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="mt-3 font-heading text-sm font-bold text-navy group-hover:text-electric">
                  {c.name}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {c.updateCount} {isMusic ? "songs" : "updates"}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}