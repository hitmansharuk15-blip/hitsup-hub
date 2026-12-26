import type { Metadata } from "next";
import { getAllCategories, queryUpdates } from "@/services/updates";
import { PageHeader } from "@/components/shared/page-header";
import { UpdateCard } from "@/components/updates/update-card";
import { MusicFolderCard } from "@/components/updates/music-folder-card";
import { UpdatesToolbar } from "@/components/updates/updates-toolbar";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { isAudioType } from "@/lib/utils";
import type { ContentType, Update } from "@/types";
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

  // Group audio items by category folder (e.g. "music")
  const audioFolders = new Map<string, { slug: string; name: string; songs: Update[] }>();
  for (const song of audioItems) {
    const key = song.categorySlug || "music";
    if (!audioFolders.has(key)) {
      audioFolders.set(key, {
        slug: key,
        name: song.categoryName || "Music",
        songs: [],
      });
    }
    audioFolders.get(key)!.songs.push(song);
  }

  // Paginate regular updates for the main grid
  const pageSize = 9;
  const totalRegular = regularItems.length;
  const totalPages = Math.max(1, Math.ceil(totalRegular / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const pagedRegular = regularItems.slice(start, start + pageSize);

  const showAudioFolders = audioFolders.size > 0 && !category;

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

        {/* Music Folder Cards (professional grouped folders) */}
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

        {/* Regular updates grid */}
        {pagedRegular.length === 0 && !showAudioFolders ? (
          <EmptyState
            title="No updates match these filters"
            description="Try a different category, content type, or reset the sort."
          />
        ) : pagedRegular.length > 0 ? (
          <>
            <p className="mb-4 text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-navy">
                {pagedRegular.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-navy">{totalRegular}</span>{" "}
              {totalRegular === 1 ? "update" : "updates"}
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pagedRegular.map((u) => (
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