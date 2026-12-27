import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCompact, formatDate } from "@/lib/utils";
import type { Update } from "@/types";

export function FeaturedShowcase({ update }: { update: Update | null }) {
  if (!update) return null;

  return (
    <section className="container-tight py-12 sm:py-16">
      <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className="eyebrow">Featured</p>
          <h2 className="section-title mt-1">This week&apos;s spotlight</h2>
        </div>
        <Button asChild variant="ghost" size="sm" className="shrink-0">
          <Link href="/updates/featured">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Link
          href={`/updates/${update.slug}`}
          className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-ink via-navy to-indigo/90 p-6 shadow-card transition-all hover:shadow-glow sm:p-10 lg:col-span-3"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid-dark opacity-40" />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber/20 blur-3xl"
          />

          <div className="relative flex flex-wrap items-center gap-2">
            <Badge tone="white" className="bg-amber/20 text-amber">
              <Star className="h-3 w-3 fill-current" /> Editor&apos;s Featured
            </Badge>
            <Badge tone="white" className="bg-white/10 text-white">
              {update.categoryName}
            </Badge>
          </div>

          <h3 className="relative mt-5 max-w-xl font-heading text-xl font-extrabold leading-tight text-white sm:mt-6 sm:text-3xl">
            {update.title}
          </h3>
          <p className="relative mt-3 max-w-lg text-sm leading-relaxed text-slate-300">
            {update.excerpt}
          </p>

          <div className="relative mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 sm:mt-8">
            <span>By {update.author.name}</span>
            <span aria-hidden>·</span>
            <span>{formatDate(update.publishedAt)}</span>
            <span aria-hidden>·</span>
            <span className="font-mono text-electric">
              {formatCompact(update.views)} views
            </span>
          </div>

          <span className="relative mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-electric sm:mt-8">
            Read the full update{" "}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        {/* Side stat stack */}
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2 lg:grid-cols-1">
          <SideStat label="Total updates" value="612+" tone="electric" />
          <SideStat label="Downloads this month" value="48.2k" tone="emerald" />
          <SideStat label="Active contributors" value="94" tone="amber" />
        </div>
      </div>
    </section>
  );
}

function SideStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "electric" | "emerald" | "amber";
}) {
  const dot =
    tone === "emerald"
      ? "bg-emerald"
      : tone === "amber"
      ? "bg-amber"
      : "bg-electric";

  return (
    <div className="card-premium flex flex-col justify-center p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
      </div>
      <span className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        {value}
      </span>
    </div>
  );
}