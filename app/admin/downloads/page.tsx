import { getAllDownloads } from "@/services/updates";
import { Badge } from "@/components/ui/badge";
import { formatCompact } from "@/lib/utils";

export const instant = false;

export default async function AdminDownloadsPage() {
  const downloads = await getAllDownloads();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Resources</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">Download Management</h1>
        <p className="mt-1 text-sm text-slate-500">All downloadable assets and counts.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-ivory/60 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Title</th>
              <th className="px-5 py-3 font-semibold">Category</th>
              <th className="px-5 py-3 font-semibold">Type</th>
              <th className="px-5 py-3 font-semibold">Size</th>
              <th className="px-5 py-3 font-semibold">Downloads</th>
            </tr>
          </thead>
          <tbody>
            {downloads.map((d) => (
              <tr key={d.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3.5 font-semibold text-navy">{d.title}</td>
                <td className="px-5 py-3.5"><Badge tone="electric">{d.categoryName}</Badge></td>
                <td className="px-5 py-3.5 font-mono text-xs">{d.fileType}</td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{d.fileSize}</td>
                <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                  {formatCompact(d.downloads)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}