import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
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
import {
  getCategoryBySlug,
  queryUpdates,
  type UpdateSort,
} from "@/services/updates";
import { UpdateCard } from "@/components/updates/update-card";
import { AudioPlaylist, type SortKey } from "@/components/updates/audio-playlist";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { formatTimeAgo, isAudioType } from "@/lib/utils";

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

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const VALID_SORTS = new Set<UpdateSort>([
  "latest",
  "popular",
  "oldest",
  "az",
  "za",
]);

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const page =
    typeof sp.page === "string" ? Math.max(1, parseInt(sp.page, 10) || 1) : 1;

  const sortRaw = typeof sp.sort === "string" ? sp.sort : "latest";
  const sort: UpdateSort = VALID_SORTS.has(sortRaw as UpdateSort)
    ? (sortRaw as UpdateSort)
    : "latest";

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const isMusicCategory =
    slug === "music" ||
    slug === "songs" ||
    slug === "audio" ||
    slug === "tamil-music" ||
    slug === "hindi-music" ||
    category.name.toLowerCase().includes("music") ||
    category.icon === "Music" ||
    category.parentSlug === "music";

  const result = await queryUpdates({
    category: slug,
    page,
    pageSize: isMusicCategory ? 200 : 9,
    sort,
  });

  const allAudio =
    isMusicCategory ||
    (result.items.length > 0 &&
      result.items.every((u) => isAudioType(u.contentType, u.fileType)));

  const Icon = isMusicCategory ? Music : icons[category.icon] ?? Folder;
  const audioSort: SortKey = sort === "popular" ? "popular" : sort;

  const parentMusic = category.parentSlug
    ? await getCategoryBySlug(category.parentSlug)
    : null;

  const subfolders = category.children ?? [];

  return (
    <>
      <div className="border-b border-border bg-white">
        <div className="container-tight py-10 sm:py-14">
          <div className="flex items-center gap-4">
            {category.parentSlug && (
              <Link
                href={`/categories/${category.parentSlug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy"
              >
                <ArrowLeft className="h-4 w-4" />{" "}
                {parentMusic?.name ?? "Parent category"}
              </Link>
            )}
            {!category.parentSlug && (
              <Link
                href="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy"
              >
                <ArrowLeft className="h-4 w-4" /> All categories
              </Link>
            )}
          </div>

          <div className="mt-6 flex items-start gap-5">
            <span
              className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white ${
                isMusicCategory
                  ? "bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600"
                  : "bg-navy"
              }`}
            >
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                {category.name}
              </h1>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-500">
                {category.description}
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-electric">
                {category.updateCount}{" "}
                {category.updateCount === 1 ? "song / update" : "songs / updates"}{" "}
                in this folder
              </p>
              {category.latestUpdatedAt && (
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-electric" />
                  Updated {formatTimeAgo(category.latestUpdatedAt)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <section className="container-tight py-10 sm:py-14">
        {/* Sub-folders inside Music (Tamil Music / Hindi Music / custom) */}
        {subfolders.length > 0 && (
          <div className="mb-10">
            <p className="eyebrow">
              <Layers className="h-3.5 w-3.5" /> Music Sub-folders
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subfolders.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/categories/${sub.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-plum/50 hover:shadow-card-hover"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white">
                    <Music className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-navy group-hover:text-plum">
                      {sub.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {sub.updateCount}{" "}
                      {sub.updateCount === 1 ? "song" : "songs"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {result.items.length === 0 ? (
          <EmptyState
            icon={isMusicCategory ? Music : Folder}
            title={`Nothing in ${category.name} yet`}
            description="Upload songs from the Admin panel — use Multi-Song Upload or attach files."
          />
        ) : allAudio ? (
          <>
            <p className="mb-5 text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-navy">
                {result.items.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-navy">{result.total}</span>{" "}
              {result.total === 1 ? "song" : "songs"} in {category.name}. Click a
              song name or music logo to play.
            </p>

            <AudioPlaylist
              updates={result.items}
              categorySlug={slug}
              currentSort={audioSort}
            />
          </>
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-navy">
                {result.items.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-navy">{result.total}</span>{" "}
              {result.total === 1 ? "update" : "updates"} in {category.name}.
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((u) => (
                <UpdateCard key={u.id} update={u} />
              ))}
            </div>

            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              basePath={`/categories/${slug}`}
              searchParams={{ sort: sort === "latest" ? undefined : sort }}
            />
          </>
        )}
      </section>
    </>
  );
}