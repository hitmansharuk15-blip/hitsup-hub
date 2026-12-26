import Link from "next/link";
import { ArrowLeft, Compass, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ivory px-4 py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid-editorial opacity-60"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[90vw] max-w-2xl -translate-x-1/2 rounded-full bg-electric/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 right-0 h-56 w-56 rounded-full bg-plum/15 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-xl rounded-2xl border border-border bg-white p-8 text-center shadow-card sm:p-12">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-md">
          <Compass className="h-8 w-8" />
        </span>

        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-electric">
          Error 404
        </p>

        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          This page could not be found
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
          The link may be broken, or the page may have been moved. Try
          searching the hub or head back to the latest updates.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-electric px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-electric/90"
          >
            <Home className="h-4 w-4" /> Back to Home
          </Link>

          <Link
            href="/updates"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-white px-5 text-sm font-semibold text-navy transition-colors hover:border-electric/40 hover:text-electric"
          >
            <ArrowLeft className="h-4 w-4" /> All Updates
          </Link>

          <Link
            href="/search"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-white px-5 text-sm font-semibold text-navy transition-colors hover:border-electric/40 hover:text-electric"
          >
            <Search className="h-4 w-4" /> Search
          </Link>
        </div>

        <p className="mt-8 text-xs text-slate-400">
          HITSUP HUB — Discover Beyond Updates.
        </p>
      </div>
    </main>
  );
}