import type { Metadata } from "next";
import { queryUpdates } from "@/services/updates";
import { PageHeader } from "@/components/shared/page-header";
import { BookmarksList } from "@/components/updates/bookmarks-list";

export const metadata: Metadata = {
  title: "Bookmarks",
  description: "Updates you have saved for later on HITSUP HUB.",
};

export default async function BookmarksPage() {
  // Fetch all available updates so the client can filter by saved slugs
  const result = await queryUpdates({ page: 1, pageSize: 100 });

  return (
    <>
      <PageHeader
        eyebrow="Saved"
        title="Bookmarks"
        description="Updates you have bookmarked. Stored in your browser — no account needed yet."
      />

      <section className="container-tight py-10 sm:py-14">
        <BookmarksList updates={result.items} />
      </section>
    </>
  );
}