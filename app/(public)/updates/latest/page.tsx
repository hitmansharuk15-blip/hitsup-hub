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
  title: "Latest Updates",
  description: "The freshest additions to HITSUP HUB, ordered by publish date.",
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

export default async function LatestUpdatesPage({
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
    queryUpdates({ page, pageSize: 9, category, contentType, sort: "latest" }),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Fresh"
        title="Latest Updates"
        description="Every new release, article and resource as it lands."
      />

      <section className="container-tight py-10 sm:py-14">
        <UpdatesToolbar
          categories={categories}
          category={category}
          contentType={contentType}
          basePath="/updates/latest"
          hideSort
        />

        {result.items.length === 0 ? (
          <EmptyState
            title="Nothing matches yet"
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
              {result.total === 1 ? "update" : "updates"}
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((u) => (
                <UpdateCard key={u.id} update={u} />
              ))}
            </div>

            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              basePath="/updates/latest"
              searchParams={{ category, contentType }}
            />
          </>
        )}
      </section>
    </>
  );
}