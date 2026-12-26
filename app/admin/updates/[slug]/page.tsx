import { notFound } from "next/navigation";
import {
  getAllCategories,
  getAllContentTypes,
  getUpdateBySlug,
} from "@/services/updates";
import { AdminUpdateForm } from "@/components/admin/update-form";

export const instant = false;

type Params = Promise<{ slug: string }>;

export default async function AdminEditUpdatePage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  const [categories, contentTypes, update] = await Promise.all([
    getAllCategories(),
    getAllContentTypes(),
    getUpdateBySlug(slug, true),
  ]);

  if (!update) notFound();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Content</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">
          Edit Update
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Editing <span className="font-semibold text-navy">{update.title}</span>
        </p>
      </div>

      <AdminUpdateForm
        categories={categories}
        contentTypes={contentTypes}
        initial={update}
      />
    </div>
  );
}