import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Cookie,
  Database,
  Download,
  FileText,
  Globe,
  Lock,
  Mail,
  RefreshCw,
  Share2,
  ShieldCheck,
  Trash2,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how HITSUP HUB collects, uses, stores and protects your information.",
  alternates: { canonical: "/privacy" },
};

const LAST_UPDATED = "December 26, 2026";

const sections: {
  id: string;
  title: string;
  icon: LucideIcon;
  content: React.ReactNode;
}[] = [
  {
    id: "overview",
    title: "1. Overview",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          HITSUP HUB (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;)
          operates a digital publishing and resource-discovery platform at
          HITSUP HUB. This Privacy Policy explains what information we collect
          when you visit, browse, download resources, use bookmarks, or sign in
          to the administrative dashboard, and how that information is used and
          protected.
        </p>
        <p>
          By using HITSUP HUB, you agree to the practices described in this
          policy. If you do not agree, please do not use the platform.
        </p>
      </>
    ),
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    icon: Database,
    content: (
      <>
        <p>We collect only the information needed to run and secure the hub:</p>
        <ul>
          <li>
            <strong>Account &amp; admin data:</strong> If you sign in to the
            Admin Dashboard, we store your name, email address, hashed password
            (using scrypt), role and account creation timestamp.
          </li>
          <li>
            <strong>Published content &amp; uploads:</strong> When administrators
            publish updates or upload files (e.g. MP3, PDF, ZIP, APK, images),
            we store file metadata (name, type, size, storage path) and the
            uploaded media itself.
          </li>
          <li>
            <strong>Usage &amp; engagement data:</strong> View counts and
            download counts on updates, plus basic technical logs (timestamps,
            requested paths, HTTP status codes) used for debugging and security.
          </li>
          <li>
            <strong>Browser-stored bookmarks:</strong> Saved updates are stored
            locally in your browser&rsquo;s <code>localStorage</code> under the
            key <code>hitsup-hub:bookmarks</code>. This data stays on your device
            and is not sent to our servers unless you submit it elsewhere.
          </li>
          <li>
            <strong>Contact &amp; newsletter submissions:</strong> If you send a
            message through the Contact page or subscribe to the newsletter, we
            receive the name, email and message you provide.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "3. How We Use Information",
    icon: FileText,
    content: (
      <>
        <ul>
          <li>To publish, organize and deliver updates, downloads and playlists.</li>
          <li>To authenticate administrators and enforce role-based access.</li>
          <li>To maintain live updates (real-time refresh when new content is published).</li>
          <li>To measure content popularity through aggregate views and downloads.</li>
          <li>To respond to contact inquiries and improve the platform experience.</li>
          <li>To detect abuse, unauthorized access attempts and security issues.</li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies-storage",
    title: "4. Cookies, Local Storage & Live Updates",
    icon: Cookie,
    content: (
      <>
        <ul>
          <li>
            <strong>Session cookie:</strong> A secure, HTTP-only cookie named{" "}
            <code>hitsup_session</code> is set after administrator/editor login.
            It contains a signed JWT (valid up to 7 days) and is used only to
            keep you signed in to <code>/admin</code>.
          </li>
          <li>
            <strong>Local storage:</strong> Bookmark slugs are saved locally in
            your browser so you can revisit saved updates without an account.
          </li>
          <li>
            <strong>Server-Sent Events (SSE):</strong> Public pages open a
            lightweight <code>/api/live</code> connection to refresh content when
            new updates are published. It does not track you across sites.
          </li>
          <li>
            <strong>No advertising cookies:</strong> We do not use third-party ad
            trackers or sell browsing data.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "uploads-downloads",
    title: "5. Uploads & Downloads Security",
    icon: Download,
    content: (
      <>
        <ul>
          <li>
            Uploading and publishing are restricted to authenticated
            administrators and editors on the server side.
          </li>
          <li>
            Accepted upload types are validated by extension and size limits
            (e.g. JPG, PNG, WEBP, MP4, MP3, WAV, PDF, ZIP, APK, DOCX).
          </li>
          <li>
            Downloadable files are served only from approved storage paths.
            When deployed with cloud storage, downloads use short-lived signed
            URLs.
          </li>
          <li>
            Uploaded files are stored outside the database as binary storage;
            only metadata and storage keys are kept in the database.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "6. Sharing & Disclosure",
    icon: Share2,
    content: (
      <>
        <p>
          We do not sell your personal information. We may share limited data
          only with:
        </p>
        <ul>
          <li>
            <strong>Infrastructure providers</strong> (hosting, database and
            object storage such as Supabase/Vercel) strictly to operate the
            platform.
          </li>
          <li>
            <strong>Legal authorities</strong> when required by applicable law or
            to protect the safety and rights of HITSUP HUB and its users.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "retention",
    title: "7. Data Retention",
    icon: Clock,
    content: (
      <>
        <p>
          Account and published content records are retained while the account
          or update remains active, or as needed for legal and security
          purposes. Uploaded files remain available until deleted by an
          administrator. Browser bookmarks remain until you clear them or clear
          your browser storage. Session cookies expire automatically after 7
          days or when you sign out.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "8. Data Security",
    icon: Lock,
    content: (
      <>
        <ul>
          <li>Passwords are hashed with salted scrypt — never stored in plain text.</li>
          <li>Session cookies are HTTP-only, SameSite=Lax, and signed with a server secret.</li>
          <li>Admin routes and mutation APIs validate the session and role on the server.</li>
          <li>Inputs are validated, uploads are type/size restricted, and database queries use Prisma parameterization when enabled.</li>
        </ul>
        <p>
          No method of transmission or storage is 100% secure; please use a
          strong, unique password for any administrator account.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "9. Your Rights & Choices",
    icon: UserCheck,
    content: (
      <>
        <ul>
          <li>
            <strong>Bookmarks:</strong> You can clear all saved bookmarks at any
            time from the <Link href="/bookmarks">Bookmarks</Link> page or by
            clearing your browser site data.
          </li>
          <li>
            <strong>Account data:</strong> Administrators/editors can request
            correction or deletion of their account by contacting us.
          </li>
          <li>
            <strong>Cookies:</strong> You can sign out to remove the session
            cookie or block cookies in your browser (admin login will not work
            without it).
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "children",
    title: "10. Children&rsquo;s Privacy",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          HITSUP HUB is not directed to children under 13. We do not knowingly
          collect personal information from children. If you believe a child has
          provided personal data, contact us and we will remove it.
        </p>
      </>
    ),
  },
  {
    id: "international",
    title: "11. International Transfers",
    icon: Globe,
    content: (
      <>
        <p>
          Our hosting and database providers may process data in data centers
          located outside your country. We rely on appropriate safeguards
          provided by those infrastructure providers when data is transferred
          internationally.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "12. Changes to This Policy",
    icon: RefreshCw,
    content: (
      <>
        <p>
          We may update this Privacy Policy to reflect changes in features or
          legal requirements. The &ldquo;Last updated&rdquo; date at the top of
          this page will always show the latest revision.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "13. Contact Us",
    icon: Mail,
    content: (
      <>
        <p>
          If you have questions about this Privacy Policy or your data, reach us
          through the <Link href="/contact">Contact page</Link> or email{" "}
          <span className="font-mono text-xs">hello@hitsup-hub.example</span>.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description="How HITSUP HUB handles account data, uploads, downloads, cookies and browser bookmarks."
      >
        <Badge tone="slate" className="inline-flex items-center gap-1.5 px-3 py-1">
          <Clock className="h-3.5 w-3.5 text-electric" /> Last updated:{" "}
          {LAST_UPDATED}
        </Badge>
      </PageHeader>

      <section className="container-tight py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sticky Table of Contents */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="lg:sticky lg:top-24">
              <div className="rounded-2xl border border-border bg-white p-5 shadow-card">
                <p className="eyebrow">On this page</p>
                <h2 className="mt-1 font-heading text-base font-bold text-navy">
                  Contents
                </h2>

                <nav className="mt-4 space-y-1">
                  {sections.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-ivory hover:text-electric"
                    >
                      <span className="h-1 w-1 shrink-0 rounded-full bg-electric/60" />
                      <span className="truncate">{s.title}</span>
                    </a>
                  ))}
                </nav>

                <div className="mt-5 border-t border-border pt-4">
                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href="/">
                        <ArrowLeft className="h-3.5 w-3.5" /> Home
                      </Link>
                    </Button>
                    <Button asChild size="sm">
                      <Link href="/contact">Contact Us</Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Quick note card */}
              <div className="mt-4 rounded-2xl border border-electric/20 bg-electric/5 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-electric">
                  <Trash2 className="h-3.5 w-3.5" /> Quick control
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Want to remove your bookmarks? Open{" "}
                  <Link
                    href="/bookmarks"
                    className="font-semibold text-electric hover:underline"
                  >
                    Bookmarks
                  </Link>{" "}
                  and click <strong>Clear all</strong>. Nothing is stored on the
                  server for visitor bookmarks.
                </p>
              </div>
            </div>
          </aside>

          {/* Main policy content */}
          <div className="min-w-0 lg:col-span-8 xl:col-span-9">
            <div className="space-y-5">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 rounded-2xl border border-border bg-white p-5 shadow-card sm:p-7"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ivory text-electric">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-heading text-lg font-extrabold text-navy sm:text-xl">
                          {section.title}
                        </h2>
                        <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 [&_li]:ml-4 [&_li]:list-disc [&_li]:mb-1.5 [&_strong]:text-navy [&_a]:font-semibold [&_a]:text-electric [&_a]:hover:underline [&_code]:rounded [&_code]:bg-ivory [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px] [&_code]:text-navy">
                          {section.content}
                        </div>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Bottom action bar */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white px-5 py-4 shadow-card">
              <p className="text-xs text-slate-500">
                Also read our{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-electric hover:underline"
                >
                  Terms of Service
                </Link>
                .
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href="/about">About HITSUP HUB</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/updates">Browse Updates</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}