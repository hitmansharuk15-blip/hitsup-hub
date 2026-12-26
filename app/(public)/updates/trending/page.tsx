import type { Metadata } from "next";
import { getAllCategories, queryUpdates } from "@/services/updates";
import { PageHeader } from "@/components/shared/page-header";
import { UpdateCard } from "@/components/updates/update-card";
import { UpdatesToolbar } from "@/components/updates/updates-toolbar";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import type { ContentType } from "@/types";
export const instant = false;
export const metadata: Metadata = {
  title: "Trending Updates",
  description: "The updates getting the most attention on HITSUP HUB right now.",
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

export default async function TrendingUpdatesPage({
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

  const [categories, result] = await Promise.all([
    getAllCategories(),
    queryUpdates({
      page,
      pageSize: 9,
      category,
      contentType,
      sort: "popular",
      trending: true,
    }),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Hot now"
        title="Trending Updates"
        description="What readers are opening, downloading and sharing this week."
      />

      <section className="container-tight py-10 sm:py-14">
        <UpdatesToolbar
          categories={categories}
          category={category}
          contentType={contentType}
          basePath="/updates/trending"
          hideSort
        />

        {result.items.length === 0 ? (
          <EmptyState
            title="No trending updates match"
            description="Try a different category or content type."
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-navy">
                {result.items.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-navy">{result.total}</span>{" "}
              trending
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((u) => (
                <UpdateCard key={u.id} update={u} />
              ))}
            </div>

            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              basePath="/updates/trending"
              searchParams={{ category, contentType }}
            />
          </>
        )}
      </section>
    </>
  );
}