import { Bell } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export const instant = false;

export default function AdminNotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Alerts</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">Notifications</h1>
        <p className="mt-1 text-sm text-slate-500">System and activity alerts.</p>
      </div>

      <EmptyState
        icon={Bell}
        title="No notifications"
        description="You're all caught up."
      />
    </div>
  );
}