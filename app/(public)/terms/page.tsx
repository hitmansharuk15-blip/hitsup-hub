import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Ban,
  Clock,
  Copyright,
  Download,
  FileText,
  Mail,
  RefreshCw,
  Scale,
  ShieldCheck,
  Upload,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions governing the use of HITSUP HUB, including updates, downloads, playlists and administrator tools.",
  alternates: { canonical: "/terms" },
};

const LAST_UPDATED = "December 26, 2026";

const sections: {
  id: string;
  title: string;
  icon: LucideIcon;
  content: React.ReactNode;
}[] = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    icon: Scale,
    content: (
      <>
        <p>
          By accessing or using HITSUP HUB (&ldquo;the Platform&rdquo;,
          &ldquo;we&rdquo;, &ldquo;us&rdquo;), you agree to be bound by these
          Terms of Service and our{" "}
          <Link href="/privacy">Privacy Policy</Link>. If you do not agree to
          these terms, you must stop using the Platform.
        </p>
        <p>
          These terms apply to all visitors, readers, downloaders, registered
          users, editors and administrators.
        </p>
      </>
    ),
  },
  {
    id: "platform-purpose",
    title: "2. Platform Purpose",
    icon: FileText,
    content: (
      <>
        <p>
          HITSUP HUB is a digital publishing and resource-discovery platform for
          articles, software, Android APKs, documents, videos, tutorials,
          website resources, announcements, and audio/music playlists.
        </p>
        <ul>
          <li>
            <strong>Public visitors</strong> can browse updates, search,
            categories, downloads, and save bookmarks locally in their browser.
          </li>
          <li>
            <strong>Administrators and editors</strong> can access the protected
            Admin Dashboard to upload, organize and publish content.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "3. Acceptable Use",
    icon: UserCheck,
    content: (
      <>
        <p>You agree to use HITSUP HUB lawfully and respectfully. You must not:</p>
        <ul>
          <li>Attempt unauthorized access to admin routes, accounts, servers, or APIs.</li>
          <li>Upload or publish malware, viruses, illegal content, or copyrighted material without permission.</li>
          <li>Use automated scraping, flooding, denial-of-service, or abusive traffic against the Platform.</li>
          <li>Impersonate HITSUP HUB staff or misrepresent your role or identity.</li>
          <li>Interfere with live update streams, security checks, or normal operation of the site.</li>
        </ul>
      </>
    ),
  },
  {
    id: "admin-accounts",
    title: "4. Administrator & Editor Accounts",
    icon: ShieldCheck,
    content: (
      <>
        <ul>
          <li>
            Access to the Admin Dashboard requires valid credentials and is
            restricted by role (Super Admin, Admin, Editor).
          </li>
          <li>
            You are responsible for keeping your login credentials confidential
            and for all activity performed under your account.
          </li>
          <li>
            We may suspend or revoke administrator/editor access if these terms
            are violated or if misuse is detected.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "content-uploads",
    title: "5. Content & Uploads",
    icon: Upload,
    content: (
      <>
        <p>
          When administrators or editors upload or publish content (including
          images, audio files, PDFs, ZIPs, APKs, videos, text and metadata), you
          confirm that:
        </p>
        <ul>
          <li>You own the content or have the legal right and permission to distribute it.</li>
          <li>The content does not infringe copyright, trademark, privacy, or other third-party rights.</li>
          <li>The files are free from known malware and comply with approved file formats and size limits.</li>
        </ul>
        <p>
          You grant HITSUP HUB permission to store, display, organize, stream
          and make uploaded content available on the public site as intended by
          the publishing controls.
        </p>
      </>
    ),
  },
  {
    id: "downloads",
    title: "6. Downloads & Third-Party Files",
    icon: Download,
    content: (
      <>
        <ul>
          <li>
            Files such as APKs, software archives, PDFs, and documents are
            provided for informational and personal use unless otherwise stated.
          </li>
          <li>
            Always scan third-party files before installing them. You are
            responsible for verifying compatibility and safety on your device.
          </li>
          <li>
            HITSUP HUB is not responsible for any loss of data, device damage,
            or software issues resulting from downloading or installing
            third-party resources.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "bookmarks",
    title: "7. Bookmarks & Local Storage",
    icon: FileText,
    content: (
      <>
        <p>
          Visitor bookmarks are stored locally in your browser using{" "}
          <code>localStorage</code>. Clearing your browser data or clicking{" "}
          <strong>Clear all</strong> on the{" "}
          <Link href="/bookmarks">Bookmarks</Link> page will permanently remove
          them from your device. Local bookmarks do not create a server account.
        </p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "8. Intellectual Property",
    icon: Copyright,
    content: (
      <>
        <p>
          The HITSUP HUB name, design system, layout, source code, graphics and
          editorial organization are owned by HITSUP HUB unless otherwise
          credited. You may not copy, resell, or redistribute the Platform
          itself without prior written permission.
        </p>
        <p>
          Individual updates and uploaded assets remain the property of their
          respective authors or rights holders.
        </p>
      </>
    ),
  },
  {
    id: "takedown",
    title: "9. Content Removal & Copyright Requests",
    icon: Ban,
    content: (
      <>
        <p>
          If you believe content on HITSUP HUB infringes your copyright or
          violates your rights, contact us through the{" "}
          <Link href="/contact">Contact page</Link> with:
        </p>
        <ul>
          <li>The exact URL of the update or file.</li>
          <li>A description of the material and your ownership/proof of rights.</li>
          <li>Your contact details for follow-up.</li>
        </ul>
        <p>
          We review valid requests and remove or restrict access to infringing
          content promptly.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    title: "10. Availability & Changes",
    icon: RefreshCw,
    content: (
      <>
        <ul>
          <li>We aim to keep the Platform available and fast, but we do not guarantee uninterrupted service.</li>
          <li>Features, categories, upload limits, and download availability may change over time.</li>
          <li>We may modify these Terms by updating the &ldquo;Last updated&rdquo; date on this page.</li>
        </ul>
      </>
    ),
  },
  {
    id: "limitation-liability",
    title: "11. Disclaimer & Limitation of Liability",
    icon: Scale,
    content: (
      <>
        <p>
          The Platform and all updates, files and downloads are provided{" "}
          <strong>&ldquo;as is&rdquo;</strong> and{" "}
          <strong>&ldquo;as available&rdquo;</strong> without warranties of any
          kind, express or implied.
        </p>
        <p>
          To the fullest extent permitted by law, HITSUP HUB and its operators
          will not be liable for any indirect, incidental, special or
          consequential damages, or for loss of data, profits, or device issues
          arising from your use of the Platform or downloaded resources.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    title: "12. Suspension & Termination",
    icon: Ban,
    content: (
      <>
        <p>
          We may suspend, restrict, or terminate access to administrator/editor
          accounts or features at any time if we detect abuse, security risks,
          unauthorized activity, or violations of these Terms.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "13. Contact Information",
    icon: Mail,
    content: (
      <>
        <p>
          For questions about these Terms of Service, content removal requests,
          or permission inquiries, contact us via the{" "}
          <Link href="/contact">Contact page</Link> or email{" "}
          <span className="font-mono text-xs">hello@hitsup-hub.example</span>.
        </p>
      </>
    ),
  },
];

export default function TermsOfServicePage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        description="Rules and conditions for using HITSUP HUB, browsing updates, downloading files, and managing administrator content."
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

              <div className="mt-4 rounded-2xl border border-amber/30 bg-amber/5 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                  <ShieldCheck className="h-3.5 w-3.5" /> Safety reminder
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Always check APK and software downloads before installing
                  them. Public updates are meant for personal, lawful use.
                </p>
              </div>
            </div>
          </aside>

          {/* Main terms content */}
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
                  href="/privacy"
                  className="font-semibold text-electric hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href="/privacy">Privacy Policy</Link>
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