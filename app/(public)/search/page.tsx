import { Suspense } from "react";
import { SearchX } from "lucide-react";
import { getAllCategories, queryUpdates } from "@/services/updates";
import { PageHeader } from "@/components/shared/page-header";
import { UpdateCard } from "@/components/updates/update-card";
import { UpdatesToolbar } from "@/components/updates/updates-toolbar";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchBar } from "@/components/home/search-bar";
import type { ContentType } from "@/types";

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

export default function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <PageHeader
        eyebrow="Search"
        title="Search HITSUP HUB"
        description="Search titles, excerpts, tags and categories. Combine with filters to narrow things down."
      />

      <Suspense
        fallback={
          <section className="container-tight py-10 sm:py-14">
            <div className="mx-auto mb-8 h-14 max-w-2xl animate-pulse rounded-2xl bg-white" />
            <div className="h-12 max-w-md animate-pulse rounded-xl bg-white" />
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-border bg-white"
                />
              ))}
            </div>
          </section>
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;

  const q = typeof sp.q === "string" ? sp.q.trim() : "";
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

  const [categories, result] = await Promise.all([
    getAllCategories(),
    queryUpdates({
      search: q || undefined,
      category,
      contentType,
      sort,
      page,
      pageSize: 9,
    }),
  ]);

  return (
    <section className="container-tight py-10 sm:py-14">
      <div className="mx-auto mb-8 max-w-2xl">
        <SearchBar />
      </div>

      <UpdatesToolbar
        categories={categories}
        category={category}
        contentType={contentType}
        sort={sort}
        basePath="/search"
      />

      {q && (
        <p className="mb-4 text-sm text-slate-500">
          Results for{" "}
          <span className="font-semibold text-navy">&ldquo;{q}&rdquo;</span>
        </p>
      )}

      {result.items.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={q ? `No results for "${q}"` : "Start typing to search"}
          description={
            q
              ? "Try fewer words, a different spelling, or remove some filters."
              : "Use the search box above to find updates, apps, tutorials and resources."
          }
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
            {result.total === 1 ? "result" : "results"}
            {q && (
              <>
                {" "}
                for <span className="font-semibold text-navy">&ldquo;{q}&rdquo;</span>
              </>
            )}
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((u) => (
              <UpdateCard key={u.id} update={u} />
            ))}
          </div>

          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            basePath="/search"
            searchParams={{
              q: q || undefined,
              category,
              contentType,
              sort: sort === "latest" ? undefined : sort,
            }}
          />
        </>
      )}
    </section>
  );
}