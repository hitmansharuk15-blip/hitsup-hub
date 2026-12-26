import { MessageSquare } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export const instant = false;

export default function AdminCommentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Moderation</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">Comment Moderation</h1>
        <p className="mt-1 text-sm text-slate-500">Review and approve reader comments.</p>
      </div>

      <EmptyState
        icon={MessageSquare}
        title="No comments to moderate"
        description="Comments will appear here once enabled on updates."
      />
    </div>
  );
}