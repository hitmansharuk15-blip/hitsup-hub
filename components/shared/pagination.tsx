import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type QueryValue = string | string[] | undefined;

export function Pagination({
  page,
  totalPages,
  basePath,
  searchParams = {},
  className,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, QueryValue>;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  function hrefFor(target: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (key === "page" || value === undefined) continue;
      if (Array.isArray(value)) {
        for (const v of value) params.append(key, v);
      } else {
        params.set(key, value);
      }
    }
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  const pages: (number | "gap")[] = [];
  const push = (n: number | "gap") => pages.push(n);
  const windowStart = Math.max(2, page - 1);
  const windowEnd = Math.min(totalPages - 1, page + 1);

  push(1);
  if (windowStart > 2) push("gap");
  for (let i = windowStart; i <= windowEnd; i++) push(i);
  if (windowEnd < totalPages - 1) push("gap");
  if (totalPages > 1) push(totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "mt-10 flex flex-wrap items-center justify-center gap-1.5",
        className
      )}
    >
      <PageLink
        href={hrefFor(Math.max(1, page - 1))}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Prev</span>
      </PageLink>

      {pages.map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-sm text-slate-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              "grid h-9 min-w-9 place-items-center rounded-xl border px-2.5 text-sm font-semibold transition-colors sm:h-10 sm:min-w-10 sm:px-3",
              p === page
                ? "border-navy bg-navy text-white"
                : "border-border bg-white text-navy hover:border-electric/40 hover:text-electric"
            )}
          >
            {p}
          </Link>
        )
      )}

      <PageLink
        href={hrefFor(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="h-4 w-4" />
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  disabled,
  children,
  ...rest
}: {
  href: string;
  disabled?: boolean;
  children: React.ReactNode;
} & React.AriaAttributes) {
  const base =
    "inline-flex h-9 sm:h-10 items-center gap-1 rounded-xl border px-3 text-sm font-semibold transition-colors";

  if (disabled) {
    return (
      <span
        aria-disabled="true"
        className={cn(base, "cursor-not-allowed border-border bg-ivory text-slate-300")}
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        base,
        "border-border bg-white text-navy hover:border-electric/40 hover:text-electric"
      )}
      {...rest}
    >
      {children}
    </Link>
  );
}