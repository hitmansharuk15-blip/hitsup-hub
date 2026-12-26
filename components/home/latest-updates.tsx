import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { UpdateCard } from "@/components/updates/update-card";
import { Button } from "@/components/ui/button";
import type { Update } from "@/types";

export function LatestUpdates({ updates }: { updates: Update[] }) {
  return (
    <section className="container-tight py-16">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Fresh</p>
          <h2 className="section-title mt-1">Latest updates</h2>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/updates/latest">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {updates.map((u) => (
          <UpdateCard key={u.id} update={u} />
        ))}
      </div>
    </section>
  );
}