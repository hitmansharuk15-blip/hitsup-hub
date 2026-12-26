"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Search, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBookmarks } from "@/components/providers/bookmarks-provider";

const links = [
  { href: "/updates", label: "Updates" },
  { href: "/categories", label: "Categories" },
  { href: "/downloads", label: "Downloads" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { bookmarks, ready } = useBookmarks();

  // Close menu whenever route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white/90 shadow-nav backdrop-blur-xl">
      <div className="container-tight flex h-16 items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex min-w-0 items-center gap-2 sm:gap-2.5"
        >
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ink via-navy to-indigo font-heading text-base font-extrabold text-white shadow-sm">
            H
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber ring-2 ring-white" />
          </span>
          <span className="truncate font-heading text-base font-extrabold tracking-tight text-navy sm:text-lg">
            HITSUP <span className="text-gradient-brand">HUB</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 rounded-full border border-border/80 bg-ivory/70 p-1 lg:flex">
          {links.map((l) => {
            const active =
              pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-semibold transition-all",
                  active
                    ? "bg-white text-navy shadow-sm ring-1 ring-border"
                    : "text-slate-600 hover:text-navy"
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="relative z-[60] flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/search"
            aria-label="Search"
            className="hidden h-10 w-10 place-items-center rounded-xl border border-border/80 bg-white text-slate-600 transition-colors hover:border-electric/40 hover:text-electric sm:grid"
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            href="/bookmarks"
            aria-label="Bookmarks"
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-border/80 bg-white text-slate-600 transition-colors hover:border-electric/40 hover:text-electric"
          >
            <Bookmark className="h-4 w-4" />
            {ready && bookmarks.length > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[10px] font-bold text-white shadow">
                {bookmarks.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            onTouchEnd={(e) => {
              e.preventDefault();
              setOpen((v) => !v);
            }}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid h-10 w-10 cursor-pointer touch-manipulation select-none place-items-center rounded-xl border border-border/80 bg-white text-navy active:scale-95 hover:border-electric/40 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 top-16 z-40 bg-ink/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile slide-down menu */}
      <div
        className={cn(
          "absolute inset-x-0 top-16 z-50 origin-top border-b border-border bg-white shadow-card-hover transition-all duration-200 lg:hidden",
          open
            ? "pointer-events-auto scale-y-100 opacity-100"
            : "pointer-events-none scale-y-95 opacity-0"
        )}
      >
        <nav className="container-tight flex flex-col gap-1 py-4">
          {links.map((l) => {
            const active =
              pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold transition-colors",
                  active
                    ? "bg-electric/10 text-electric"
                    : "text-slate-700 hover:bg-ivory hover:text-navy"
                )}
              >
                {l.label}
              </Link>
            );
          })}
          <Link
            href="/search"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-2 rounded-xl bg-ivory px-4 py-3 text-base font-semibold text-navy"
          >
            <Search className="h-4 w-4 text-electric" /> Search updates
          </Link>
        </nav>
      </div>
    </header>
  );
}