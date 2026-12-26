import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Shield, Zap, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about HITSUP HUB — a premium digital publishing and resource-discovery platform.",
};

const values = [
  {
    icon: BookOpen,
    title: "Curated, not crowded",
    text: "Every update is reviewed before it lands. No noise, no auto-scraped feeds.",
  },
  {
    icon: Shield,
    title: "Safe by default",
    text: "Files are scanned, verified and delivered through signed URLs — never through open buckets.",
  },
  {
    icon: Zap,
    title: "Fast everywhere",
    text: "Server-rendered pages, edge caching and optimized assets. The hub loads fast on any connection.",
  },
  {
    icon: Users,
    title: "Built for the curious",
    text: "Readers, tinkerers, developers, students — anyone who likes to know what's new.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Discover Beyond Updates."
        description="HITSUP HUB is a premium digital publishing and resource-discovery platform — a single place for updates across technology, software, apps, gaming, education and more."
      />

      <section className="container-tight py-14 sm:py-20">
        {/* Story + stats */}
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <h2 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
              Our story
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-600">
              <p>
                HITSUP HUB started with a simple frustration: useful digital
                updates — a new app release, a migration guide, a study
                resource — are scattered across inboxes, group chats, and
                abandoned forum threads. We wanted a single, well-organized
                place where everything useful lands.
              </p>
              <p>
                We built it as an editorial platform first. Every entry is
                checked, tagged, and filed under one of twelve content
                categories. Every downloadable file is security-screened
                before it becomes available. The result reads more like a
                magazine than a blog, and works more like a library than a
                feed.
              </p>
              <p>
                Today HITSUP HUB serves readers across dozens of countries. We
                are still editorially driven, still independent, and still
                adding the categories people actually need.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-2">
            <div className="grid gap-4">
              <Stat label="Published updates" value="612+" />
              <Stat label="Active categories" value="12" />
              <Stat label="Monthly downloads" value="48.2k" />
              <Stat label="Contributors" value="94" />
            </div>
          </aside>
        </div>

        {/* Values */}
        <div className="mt-16">
          <h2 className="font-heading text-2xl font-bold text-navy sm:text-3xl">
            What we stand for
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <div
                key={v.title}
                className="rounded-2xl border border-border bg-white p-6 shadow-card"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-ivory text-navy">
                  <v.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-heading text-base font-bold text-navy">
                  {v.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  {v.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 rounded-2xl border border-border bg-navy p-8 sm:p-12">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
                Start exploring the hub
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                Jump into the latest updates, browse categories, or grab a
                download.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/updates">
                  Browse updates <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/15 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
              >
                <Link href="/contact">Get in touch</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-card">
      <p className="font-heading text-3xl font-extrabold tracking-tight text-navy">
        {value}
      </p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
    </div>
  );
}