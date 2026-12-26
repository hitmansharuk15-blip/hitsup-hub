import Link from "next/link";
import { ArrowRight, Bookmark, Download, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "./search-bar";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-paper">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid-editorial opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_78%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[90vw] max-w-[42rem] -translate-x-1/2 rounded-full bg-electric/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-10 h-48 w-48 rounded-full bg-plum/15 blur-3xl"
      />

      <div className="container-tight relative py-14 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-electric/20 bg-white px-3 py-1.5 text-[11px] font-semibold text-navy shadow-sm sm:gap-2 sm:px-3.5 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5 text-electric" />
            Discover Beyond Updates
            <span className="hidden h-1 w-1 rounded-full bg-amber sm:inline-block" />
            <span className="hidden text-slate-500 sm:inline">Audio · Software · Guides</span>
          </span>

          <h1 className="mt-5 font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-navy sm:mt-6 sm:text-5xl lg:text-6xl">
            The editorial home for{" "}
            <span className="text-gradient-brand">digital updates</span>,
            playlists and resources.
          </h1>

          <p className="mx-auto mt-4 max-w-xl px-2 text-sm leading-relaxed text-slate-600 sm:mt-5 sm:text-lg">
            Explore curated technology, software, apps, music folders and
            learning kits — organised in one fast, modern hub.
          </p>

          <div className="mx-auto mt-6 max-w-xl sm:mt-8">
            <SearchBar />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:mt-6 sm:gap-3">
            <Button asChild size="lg" className="w-full shadow-glow sm:w-auto">
              <Link href="/updates">
                Browse all updates <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <Link href="/categories">Explore categories</Link>
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-500 sm:mt-8">
            <Link
              href="/categories/music"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 transition-colors hover:border-plum/40 hover:text-plum"
            >
              <span className="h-2 w-2 rounded-full bg-plum" /> Music Folders
            </Link>
            <Link
              href="/updates/trending"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 transition-colors hover:border-coral/40 hover:text-coral"
            >
              <TrendingUp className="h-3.5 w-3.5 text-coral" /> Trending
            </Link>
            <Link
              href="/downloads"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 transition-colors hover:border-emerald/40 hover:text-emerald"
            >
              <Download className="h-3.5 w-3.5 text-emerald" /> Downloads
            </Link>
            <Link
              href="/bookmarks"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 transition-colors hover:border-electric/40 hover:text-electric"
            >
              <Bookmark className="h-3.5 w-3.5 text-electric" /> Saved
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}