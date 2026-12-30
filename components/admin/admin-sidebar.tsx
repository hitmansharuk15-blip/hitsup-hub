"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Bell,
  Download,
  FileText,
  Folder,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Music,
  Plus,
  Settings,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/updates", label: "Manage Updates", icon: FileText, exact: true },
  { href: "/admin/updates/new", label: "Create New Update", icon: Plus, exact: true },
  { href: "/admin/add-music", label: "Add Music", icon: Music, exact: false },
  { href: "/admin/categories", label: "Categories", icon: Folder, exact: false },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon, exact: false },
  { href: "/admin/users", label: "User Management", icon: Users, exact: false },
  { href: "/admin/comments", label: "Comments", icon: MessageSquare, exact: false },
  { href: "/admin/downloads", label: "Downloads", icon: Download, exact: false },
  { href: "/admin/analytics", label: "Analytics", icon: Activity, exact: false },
  { href: "/admin/notifications", label: "Notifications", icon: Bell, exact: false },
  { href: "/admin/settings", label: "Website Settings", icon: Settings, exact: false },
];

export function AdminSidebar({
  user,
}: {
  user: { name: string; email: string; role: string };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login?next=/admin");
    router.refresh();
  }

  function isActive(item: (typeof navItems)[number]) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return (
    <>
      {/* Mobile top bar button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open admin menu"
        className="fixed left-4 top-3 z-[60] grid h-10 w-10 place-items-center rounded-xl border border-border bg-white text-navy shadow-card lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-navy text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link
            href="/admin"
            className="flex items-center gap-2.5"
            onClick={() => setOpen(false)}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-electric font-heading text-base font-extrabold text-white">
              H
            </span>
            <div>
              <p className="font-heading text-sm font-extrabold leading-none">
                HITSUP HUB
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-slate-400">
                Admin Panel
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-electric text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/5 p-3">
            <p className="truncate font-heading text-sm font-bold text-white">
              {user.name}
            </p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-electric/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-electric">
              {user.role.replace("_", " ")}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-rose-400/50 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>
    </>
  );
}