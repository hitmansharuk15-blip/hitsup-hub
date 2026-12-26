import { Suspense } from "react";
import { getAllCategories, getAllContentTypes } from "@/services/updates";
import { AdminUpdateForm } from "@/components/admin/update-form";

export const instant = false;

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default function AdminNewUpdatePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-white" />
      }
    >
      <NewUpdateContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewUpdateContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Keep searchParams await so Next.js 16 route typing stays valid
  const sp = await searchParams;
  const requestedCategory =
    typeof sp.category === "string" ? sp.category : undefined;

  const [categories, contentTypes] = await Promise.all([
    getAllCategories(),
    getAllContentTypes(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Content</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">
          Create New Update
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Fill in the details below to draft or publish a new update. Use{" "}
          <span className="font-semibold text-purple-700">Add Music</span> in the
          sidebar for multi-song playlist uploads.
        </p>
      </div>

      <AdminUpdateForm
        categories={categories}
        contentTypes={contentTypes}
        initialCategorySlug={requestedCategory}
      />
    </div>
  );
}