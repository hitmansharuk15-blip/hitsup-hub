import Link from "next/link";
import { ArrowLeft, Bookmark, ShieldCheck, Zap } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Left editorial panel (desktop) */}
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-navy p-10 text-white lg:flex xl:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse at top left, black 35%, transparent 85%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-electric/25 blur-3xl"
        />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white font-heading text-lg font-extrabold text-navy">
              H
            </span>
            <span className="font-heading text-xl font-extrabold tracking-tight">
              HITSUP <span className="text-electric">HUB</span>
            </span>
          </Link>

          <div className="mt-20 max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-electric">
              Member access
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight xl:text-4xl">
              Discover Beyond Updates.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Sign in to save bookmarks, track download history, and manage
              published resources from one secure hub.
            </p>
          </div>
        </div>

        <div className="relative grid gap-4">
          <FeatureRow
            icon={Bookmark}
            title="Synced bookmarks"
            text="Keep your favorite updates one click away."
          />
          <FeatureRow
            icon={Zap}
            title="Fast discovery"
            text="Search and filter across every category and content type."
          />
          <FeatureRow
            icon={ShieldCheck}
            title="Role-based access"
            text="Separate reader, editor and admin permissions."
          />
        </div>

        <p className="relative text-xs text-slate-400">
          © 2026 HITSUP HUB. All rights reserved.
        </p>
      </aside>

      {/* Right form area */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy font-heading text-sm font-extrabold text-white">
              H
            </span>
            <span className="font-heading text-base font-extrabold text-navy">
              HITSUP <span className="text-electric">HUB</span>
            </span>
          </Link>
          <div className="hidden lg:block" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}

function FeatureRow({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Bookmark;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-electric">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="font-heading text-sm font-bold text-white">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{text}</p>
      </div>
    </div>
  );
}