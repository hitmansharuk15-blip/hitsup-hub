import Link from "next/link";
import { UpdateCard } from "@/components/updates/update-card";
import type { Update } from "@/types";

export function EditorsPicks({ updates }: { updates: Update[] }) {
  return (
    <section className="container-tight py-16">
      <div className="mb-8">
        <p className="eyebrow">Curated</p>
        <h2 className="section-title mt-1">Editor's picks</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {updates.map((u) => (
          <UpdateCard key={u.id} update={u} />
        ))}
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/updates/featured"
          className="text-sm font-semibold text-electric hover:underline"
        >
          View all editor's picks →
        </Link>
      </div>
    </section>
  );
}