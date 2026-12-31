import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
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
import {
  getCategoryBySlug,
  queryUpdates,
  type UpdateSort,
} from "@/services/updates";
import { UpdateCard } from "@/components/updates/update-card";
import { AudioPlaylist, type SortKey } from "@/components/updates/audio-playlist";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { categoryHref, formatTimeAgo, isAudioType } from "@/lib/utils";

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

type Params = Promise<{ slug: string[] }>;
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const VALID_SORTS = new Set<UpdateSort>([
  "latest",
  "popular",
  "oldest",
  "az",
  "za",
]);

async function resolveCategoryFromSegments(pathSegs: string[]) {
  if (pathSegs.length === 0 || pathSegs.length > 2) return null;

  if (pathSegs.length === 1) {
    return getCategoryBySlug(pathSegs[0]);
  }

  const [parentSlug, childSlug] = pathSegs;
  const child = await getCategoryBySlug(childSlug);
  if (!child || child.parentSlug !== parentSlug) return null;
  return child;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug: slugSegments } = await params;
  const pathSegs = slugSegments ?? [];

  const category = await resolveCategoryFromSegments(pathSegs);
  if (!category) return { title: "Category not found" };

  return {
    title: category.name,
    description: category.description,
    alternates: {
      canonical: categoryHref(category.slug, category.parentSlug),
    },
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug: slugSegments } = await params;
  const sp = await searchParams;
  const pathSegs = slugSegments ?? [];

  if (pathSegs.length === 0 || pathSegs.length > 2) notFound();

  const category = await resolveCategoryFromSegments(pathSegs);
  if (!category) notFound();

  // Old flat URL for a child category → redirect to nested URL
  if (pathSegs.length === 1 && category.parentSlug) {
    permanentRedirect(
      `/categories/${category.parentSlug}/${category.slug}`
    );
  }

  const page =
    typeof sp.page === "string" ? Math.max(1, parseInt(sp.page, 10) || 1) : 1;

  const sortRaw = typeof sp.sort === "string" ? sp.sort : "latest";
  const sort: UpdateSort = VALID_SORTS.has(sortRaw as UpdateSort)
    ? (sortRaw as UpdateSort)
    : "latest";

  const slug = category.slug;

  const isMusicCategory =
    slug === "music" ||
    slug === "songs" ||
    slug === "audio" ||
    slug === "tamil-music" ||
    slug === "hindi-music" ||
    category.name.toLowerCase().includes("music") ||
    category.icon === "Music" ||
    category.parentSlug === "music";

  const subfolders = category.children ?? [];

  // Direct songs only — sub-folder songs are shown when you open that sub-folder
  const result = await queryUpdates({
    category: slug,
    page,
    pageSize: isMusicCategory ? 200 : 9,
    sort,
    includeSubcategories: false,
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

  const categoryPath = categoryHref(category.slug, category.parentSlug);

  return (
    <>
      <div className="border-b border-border bg-white">
        <div className="container-tight py-10 sm:py-14">
          <div className="flex items-center gap-4">
            {category.parentSlug ? (
              <Link
                href={categoryHref(category.parentSlug)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy"
              >
                <ArrowLeft className="h-4 w-4" />{" "}
                {parentMusic?.name ?? "Parent category"}
              </Link>
            ) : (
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
                {category.updateCount === 1
                  ? "song / update"
                  : "songs / updates"}{" "}
                {subfolders.length > 0
                  ? "in this folder & sub-folders"
                  : "in this folder"}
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
        {/* Sub-folders: Tamil Music, Hindi Music, custom */}
        {subfolders.length > 0 && (
          <div className="mb-10">
            <p className="eyebrow inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" /> Music Sub-folders
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Click a sub-folder to open it and play its songs.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subfolders.map((sub) => {
                const subHref = categoryHref(sub.slug, sub.parentSlug ?? category.slug);
                return (
                  <Link
                    key={sub.slug}
                    href={subHref}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-plum/50 hover:shadow-card-hover"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white">
                        <Music className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-bold text-navy group-hover:text-plum">
                          {sub.name}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                          {sub.description}
                        </p>
                        <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-purple-700">
                          {sub.updateCount}{" "}
                          {sub.updateCount === 1 ? "song" : "songs"}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-purple-600/10 px-2.5 py-1 text-[11px] font-bold text-purple-700 group-hover:bg-purple-600 group-hover:text-white">
                      Open <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Direct songs / updates inside this category */}
        {result.items.length === 0 ? (
          subfolders.length > 0 ? (
            <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/40 p-6 text-center text-sm text-slate-600">
              Songs in <strong>{category.name}</strong> are organized inside the
              sub-folders above. Click a sub-folder to view and play its songs.
            </div>
          ) : (
            <EmptyState
              icon={isMusicCategory ? Music : Folder}
              title={`Nothing in ${category.name} yet`}
              description="Upload songs from the Admin panel — use Multi-Song Upload or attach files."
            />
          )
        ) : allAudio ? (
          <>
            {subfolders.length > 0 && (
              <h2 className="mb-3 font-heading text-lg font-bold text-navy">
                Songs directly in {category.name}
              </h2>
            )}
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
              categoryPath={categoryPath}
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
              basePath={categoryPath}
              searchParams={{ sort: sort === "latest" ? undefined : sort }}
            />
          </>
        )}
      </section>
    </>
  );
}