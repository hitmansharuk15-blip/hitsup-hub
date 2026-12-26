import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-clip bg-ivory">
      <AdminSidebar
        user={{ name: user.name, email: user.email, role: user.role }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white px-4 pl-16 sm:px-6 lg:pl-8 lg:pr-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate text-sm font-semibold text-slate-500">
              Admin Workspace
            </span>
            <span className="hidden shrink-0 rounded-full bg-electric/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-electric sm:inline-block">
              {user.role.replace("_", " ")}
            </span>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-navy"
          >
            <span className="hidden sm:inline">View public site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main className="min-w-0 flex-1 p-3.5 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}