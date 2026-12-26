import { Image as ImageIcon, UploadCloud } from "lucide-react";

export const instant = false;

export default function AdminMediaPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Assets</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">Media Library</h1>
        <p className="mt-1 text-sm text-slate-500">Uploaded thumbnails and attachments.</p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center shadow-card">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ivory text-electric">
          <UploadCloud className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold text-navy">
          Media upload connects in Phase 7
        </h2>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Supabase Storage signed upload/download URLs will be wired here.
        </p>
      </div>
    </div>
  );
}