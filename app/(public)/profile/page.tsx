import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, User as UserIcon } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Account",
  description: "Visitor information and bookmarks on HITSUP HUB.",
};

export default function ProfilePage() {
  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Visitor Access"
        description="All public updates, downloads and bookmarks work without creating an account."
      />

      <section className="container-tight py-10 sm:py-14">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-ivory text-navy">
            <UserIcon className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl font-bold text-navy">
            Public browsing enabled
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Bookmarks are saved locally in your browser. No sign-in is required
            to browse updates, search resources, or download files.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/bookmarks">
                <Bookmark className="h-4 w-4" /> My Bookmarks
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/updates">Explore Updates</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}