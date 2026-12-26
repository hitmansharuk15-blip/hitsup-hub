import { listUsers } from "@/lib/auth/store";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const instant = false;

export default async function AdminUsersPage() {
  const users = await listUsers();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Access</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">
          User Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {users.length} registered {users.length === 1 ? "account" : "accounts"}.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
        {users.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border bg-ivory/60 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-5 py-3.5 font-semibold text-navy">
                      {u.name}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone="electric">
                        {u.role.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}