import type { Metadata } from "next";
import { getAllCategories, queryUpdates } from "@/services/updates";
import { PageHeader } from "@/components/shared/page-header";
import { UpdateCard } from "@/components/updates/update-card";
import { MusicFolderCard } from "@/components/updates/music-folder-card";
import { UpdatesToolbar } from "@/components/updates/updates-toolbar";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { isAudioType } from "@/lib/utils";
import type { Category, ContentType, Update } from "@/types";

export const instant = false;

export const metadata: Metadata = {
  title: "All Updates",
  description: "Browse every published update on HITSUP HUB.",
};

const CONTENT_TYPE_SET = new Set<ContentType>([
  "ARTICLE",
  "SOFTWARE",
  "APK",
  "VIDEO",
  "DOCUMENT",
  "RESOURCE",
  "TUTORIAL",
  "ANNOUNCEMENT",
  "AUDIO",
  "MUSIC",
]);

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function UpdatesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  const page =
    typeof sp.page === "string" ? Math.max(1, parseInt(sp.page, 10) || 1) : 1;
  const category = typeof sp.category === "string" ? sp.category : undefined;

  const contentTypeRaw =
    typeof sp.contentType === "string" ? sp.contentType : undefined;
  const contentType =
    contentTypeRaw && CONTENT_TYPE_SET.has(contentTypeRaw as ContentType)
      ? (contentTypeRaw as ContentType)
      : undefined;

  const sort = sp.sort === "popular" ? "popular" : "latest";

  const [categories, allMatching] = await Promise.all([
    getAllCategories(),
    queryUpdates({
      page: 1,
      pageSize: 200,
      category,
      contentType,
      sort,
    }),
  ]);

  // Separate audio/music items from regular updates
  const audioItems = allMatching.items.filter((u) =>
    isAudioType(u.contentType, u.fileType)
  );

  const regularItems = allMatching.items.filter(
    (u) => !isAudioType(u.contentType, u.fileType)
  );

  // Map child category slug -> parent slug, and top-level category info
  const parentByChild = new Map<string, string>();
  const topCategoryBySlug = new Map<string, Category>();

  for (const c of categories) {
    if (!c.parentSlug) {
      topCategoryBySlug.set(c.slug, c);
    } else {
      parentByChild.set(c.slug, c.parentSlug);
    }
  }

  // Group audio items by their TOP-LEVEL parent folder
  // (e.g. Tamil Music / Hindi Music songs all go inside "Music" folder card)
  const audioFolders = new Map<
    string,
    { slug: string; name: string; songs: Update[] }
  >();

  for (const song of audioItems) {
    const key =
      parentByChild.get(song.categorySlug) ?? song.categorySlug ?? "music";
    const topCat = topCategoryBySlug.get(key);

    if (!audioFolders.has(key)) {
      audioFolders.set(key, {
        slug: key,
        name: topCat?.name ?? song.categoryName ?? "Music",
        songs: [],
      });
    }
    audioFolders.get(key)!.songs.push(song);
  }

  // When a specific category filter is active, show all items (audio + regular)
  // in the main grid instead of hiding audio behind folder cards.
  const isFiltered = Boolean(category || contentType);

  const gridItems = isFiltered ? allMatching.items : regularItems;

  // Paginate main grid
  const pageSize = 9;
  const totalGrid = gridItems.length;
  const totalPages = Math.max(1, Math.ceil(totalGrid / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const pagedGrid = gridItems.slice(start, start + pageSize);

  const showAudioFolders = audioFolders.size > 0 && !isFiltered;

  return (
    <>
      <PageHeader
        eyebrow="Explore"
        title="All Updates"
        description="Everything published on HITSUP HUB — music folders, articles, software and resources."
      />

      <section className="container-tight py-10 sm:py-14">
        <UpdatesToolbar
          categories={categories}
          category={category}
          contentType={contentType}
          sort={sort}
        />

        {/* Music Folder Cards (grouped: Music contains Tamil/Hindi sub-folder songs) */}
        {showAudioFolders && (
          <div className="mb-10 space-y-4">
            {Array.from(audioFolders.values()).map((folder) => (
              <MusicFolderCard
                key={folder.slug}
                folderSlug={folder.slug}
                folderName={folder.name}
                songs={folder.songs}
              />
            ))}
          </div>
        )}

        {/* Updates grid (or all items when filtered) */}
        {pagedGrid.length === 0 && !showAudioFolders ? (
          <EmptyState
            title="No updates match these filters"
            description="Try a different category, content type, or reset the sort."
          />
        ) : pagedGrid.length > 0 ? (
          <>
            <p className="mb-4 text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-navy">
                {pagedGrid.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-navy">{totalGrid}</span>{" "}
              {totalGrid === 1 ? "update" : "updates"}
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pagedGrid.map((u) => (
                <UpdateCard key={u.id} update={u} />
              ))}
            </div>

            <Pagination
              page={safePage}
              totalPages={totalPages}
              basePath="/updates"
              searchParams={{
                category,
                contentType,
                sort: sort === "latest" ? undefined : sort,
              }}
            />
          </>
        ) : null}
      </section>
    </>
  );
}