"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category, ContentType } from "@/types";

const CONTENT_TYPES: { value: ContentType | ""; label: string }[] = [
  { value: "", label: "All types" },
  { value: "ARTICLE", label: "Article" },
  { value: "SOFTWARE", label: "Software" },
  { value: "APK", label: "APK" },
  { value: "VIDEO", label: "Video" },
  { value: "DOCUMENT", label: "Document" },
  { value: "RESOURCE", label: "Resource" },
  { value: "TUTORIAL", label: "Tutorial" },
  { value: "ANNOUNCEMENT", label: "Announcement" },
];

export function UpdatesToolbar({
  categories,
  category,
  contentType,
  sort,
  basePath = "/updates",
  hideCategory = false,
  hideContentType = false,
  hideSort = false,
}: {
  categories: Category[];
  category?: string;
  contentType?: ContentType;
  sort?: "latest" | "popular";
  basePath?: string;
  hideCategory?: boolean;
  hideContentType?: boolean;
  hideSort?: boolean;
}) {
  const router = useRouter();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams();

    if (category && key !== "category") params.set("category", category);
    if (contentType && key !== "contentType") params.set("contentType", contentType);
    if (sort && key !== "sort") params.set("sort", sort);

    if (value) params.set(key, value);
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center">
        {!hideCategory && (
          <Select
            icon={<Filter className="h-4 w-4 text-slate-400" />}
            value={category ?? ""}
            onChange={(v) => updateParam("category", v)}
            options={[
              { value: "", label: "All categories" },
              ...categories.map((c) => ({ value: c.slug, label: c.name })),
            ]}
          />
        )}
        {!hideContentType && (
          <Select
            value={contentType ?? ""}
            onChange={(v) => updateParam("contentType", v)}
            options={CONTENT_TYPES}
          />
        )}
      </div>

      {!hideSort && (
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Sort
          </span>
          <div className="inline-flex rounded-xl border border-border bg-white p-1">
            <SortButton
              active={(sort ?? "latest") === "latest"}
              onClick={() => updateParam("sort", "latest")}
              label="Latest"
            />
            <SortButton
              active={sort === "popular"}
              onClick={() => updateParam("sort", "popular")}
              label="Popular"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function Select({
  icon,
  value,
  onChange,
  options,
}: {
  icon?: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative inline-flex w-full sm:w-auto">
      {icon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
          {icon}
        </span>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-10 w-full appearance-none truncate rounded-xl border border-border bg-white pr-9 text-base sm:text-sm font-medium text-navy transition-colors hover:border-electric/40 focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/20 sm:w-auto",
          icon ? "pl-9" : "pl-4"
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

function SortButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-8 rounded-lg px-3 text-xs font-semibold transition-colors",
        active ? "bg-navy text-white" : "text-slate-600 hover:text-navy"
      )}
    >
      {label}
    </button>
  );
}