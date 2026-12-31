import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveViews } from "@/components/updates/live-views";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Download,
  User,
  Package,
  Monitor,
  Tag as TagIcon,
  Cpu,
  AppWindow,
  Smartphone,
  Gamepad2,
  FileText,
  PlayCircle,
  Music,
  type LucideIcon,
} from "lucide-react";
import { getUpdateBySlug, getRelatedUpdates } from "@/services/updates";
import { Badge } from "@/components/ui/badge";
import { UpdateCard } from "@/components/updates/update-card";
import { BookmarkButton } from "@/components/updates/bookmark-button";
import { AudioPlayer } from "@/components/updates/audio-player";
import { VideoPlayer } from "@/components/updates/video-player";
import { DownloadButton } from "@/components/updates/download-button";
import {
  cleanAudioTitle,
  formatCompact,
  formatDate,
  formatTimeAgo,
  isAudioType,
} from "@/lib/utils";
import type { ContentType } from "@/types";

export const instant = false;

const VIDEO_EXTS = new Set(["MP4", "WEBM", "MOV", "MKV", "AVI"]);

const typeMeta: Record<
  string,
  { icon: LucideIcon; gradient: string; label: string }
> = {
  ARTICLE: { icon: FileText, gradient: "from-navy to-slate-700", label: "Article" },
  SOFTWARE: { icon: AppWindow, gradient: "from-electric to-indigo-600", label: "Software" },
  APK: { icon: Smartphone, gradient: "from-emerald to-teal-600", label: "APK" },
  VIDEO: { icon: PlayCircle, gradient: "from-rose-500 to-orange-500", label: "Video" },
  DOCUMENT: { icon: FileText, gradient: "from-slate-600 to-slate-800", label: "Document" },
  RESOURCE: { icon: Download, gradient: "from-violet-600 to-fuchsia-600", label: "Resource" },
  TUTORIAL: { icon: Cpu, gradient: "from-electric to-sky-500", label: "Tutorial" },
  ANNOUNCEMENT: { icon: Gamepad2, gradient: "from-amber-500 to-orange-600", label: "Announcement" },
  AUDIO: { icon: Music, gradient: "from-indigo-600 via-purple-600 to-fuchsia-600", label: "Audio" },
  MUSIC: { icon: Music, gradient: "from-indigo-600 via-purple-600 to-fuchsia-600", label: "Music" },
};

function getTypeMeta(contentType: ContentType, fileType?: string) {
  const ct = String(contentType || "").toUpperCase();
  const audio = isAudioType(contentType, fileType);

  if (audio) {
    return {
      icon: Music,
      gradient: "from-indigo-600 via-purple-600 to-fuchsia-600",
      label: ct === "MUSIC" ? "MUSIC" : "AUDIO",
      isAudio: true,
    };
  }

  const meta = typeMeta[ct] ?? {
    icon: FileText,
    gradient: "from-navy to-slate-700",
    label: String(contentType).replace(/_/g, " "),
  };
  return { ...meta, isAudio: false };
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const update = await getUpdateBySlug(slug);
  if (!update) return { title: "Update not found" };

  const songName = isAudioType(update.contentType, update.fileType)
    ? cleanAudioTitle(update.fileName || update.title)
    : update.title;

  return {
    title: songName,
    description: update.excerpt,
    openGraph: {
      title: songName,
      description: update.excerpt,
      type: "article",
      publishedTime: update.publishedAt,
      authors: [update.author.name],
      tags: update.tags,
    },
    alternates: { canonical: `/updates/${update.slug}` },
  };
}

export default async function UpdateDetailPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  const update = await getUpdateBySlug(slug);
  if (!update) notFound();

  const related = await getRelatedUpdates(slug, 3);
  const meta = getTypeMeta(update.contentType, update.fileType);
  const Icon = meta.icon;

  const upperFileType = (update.fileType || "").toUpperCase();
  const isAudioFile = ["MP3", "WAV", "M4A", "OGG", "AAC", "FLAC"].includes(
    upperFileType
  );
  const isVideoFile =
    VIDEO_EXTS.has(upperFileType) ||
    String(update.contentType || "").toUpperCase() === "VIDEO";

  const songName = cleanAudioTitle(update.fileName || update.title);

  const body = update.content ?? update.excerpt;
  const paragraphs = body.split("\n\n").filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": isVideoFile
      ? "VideoObject"
      : isAudioFile
      ? "AudioObject"
      : "Article",
    name: songName,
    headline: update.title,
    description: update.excerpt,
    datePublished: update.publishedAt,
    author: { "@type": "Person", name: update.author.name },
    articleSection: update.categoryName,
    keywords: update.tags.join(", "),
    url: `/updates/${update.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="border-b border-border bg-white">
        <div className="container-tight py-5">
          <Link
            href="/updates"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" /> All updates
          </Link>
        </div>
      </div>

      <article className="container-tight py-10 sm:py-14">
        <div className="mx-auto w-full min-w-0 max-w-3xl">
          {/* Type header strip with logo + song/video name */}
          <div
            className={`flex flex-wrap items-center gap-3 rounded-2xl bg-gradient-to-br ${meta.gradient} px-5 py-3`}
          >
            <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/15">
              <Icon className="h-4 w-4 text-white" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-white/90">
              {meta.label}
            </span>
            {isAudioFile && (
              <span className="ml-auto inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
                <Music className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{songName}</span>
              </span>
            )}
          </div>

          {/* Uploaded thumbnail — lazy loaded for speed */}
          {update.thumbnailUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={update.thumbnailUrl}
              alt={update.title}
              loading="lazy"
              decoding="async"
              className="mt-6 aspect-[16/9] w-full rounded-2xl border border-border object-cover shadow-card"
            />
          )}

          {/* Badges + bookmark */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/categories/${update.categorySlug}`}>
                <Badge tone="electric">{update.categoryName}</Badge>
              </Link>
              {update.featured && <Badge tone="emerald">★ Featured</Badge>}
              {update.trending && <Badge tone="navy">Trending</Badge>}
            </div>
            <BookmarkButton slug={update.slug} variant="full" />
          </div>

          {/* Song Name / Title with music logo */}
          <h1 className="mt-4 flex min-w-0 items-center gap-3 font-heading text-2xl font-extrabold leading-tight tracking-tight text-navy break-words sm:text-3xl lg:text-4xl">
            {meta.isAudio && (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow sm:h-11 sm:w-11">
                <Music className="h-5 w-5" />
              </span>
            )}
            {isVideoFile && (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow sm:h-11 sm:w-11">
                <PlayCircle className="h-5 w-5" />
              </span>
            )}
            <span className="min-w-0 break-words">
              {meta.isAudio ? songName : update.title}
            </span>
          </h1>

          {meta.isAudio && update.title !== songName && (
            <p className="mt-1 text-sm font-medium text-slate-500">
              Update: {update.title}
            </p>
          )}

          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {update.excerpt}
          </p>

          {/* Meta row */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-4 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4" /> {update.author.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {formatDate(update.publishedAt)}
              <span className="text-xs text-slate-400">
                · {formatTimeAgo(update.publishedAt)}
              </span>
            </span>

            {/* Real-time view counter */}
            <LiveViews slug={update.slug} initialViews={update.views} />

            {update.downloads > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Download className="h-4 w-4" /> {formatCompact(update.downloads)} downloads
              </span>
            )}
            {update.version && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Package className="h-4 w-4" /> v{update.version}
              </span>
            )}
            {update.platform && (
              <span className="inline-flex items-center gap-1.5">
                <Monitor className="h-4 w-4" /> {update.platform}
              </span>
            )}
          </div>

          {/* Media players: Audio / Video / File */}
          {update.fileUrl && isAudioFile ? (
            <AudioPlayer
              src={update.fileUrl}
              slug={update.slug}
              songName={songName}
              subtitle={update.title}
              fileType={update.fileType}
              fileSize={update.fileSize}
            />
          ) : update.fileUrl && isVideoFile ? (
            <VideoPlayer
              src={update.fileUrl}
              poster={update.thumbnailUrl}
              title={update.title}
              fileType={update.fileType}
              fileSize={update.fileSize}
              slug={update.slug}
            />
          ) : update.fileUrl ? (
            <div className="mt-6">
              <DownloadButton
                slug={update.slug}
                fileType={update.fileType}
                fileSize={update.fileSize}
              />
            </div>
          ) : null}

          {/* Body */}
          <div className="mt-8">
            {paragraphs.map((p, i) => (
              <p
                key={i}
                className="mb-5 text-base leading-relaxed text-slate-700"
              >
                {p}
              </p>
            ))}
          </div>

          {/* Tags */}
          {update.tags.length > 0 && (
            <div className="mt-10 border-t border-border pt-6">
              <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <TagIcon className="h-3.5 w-3.5" /> Tags
              </p>
              <div className="flex flex-wrap gap-2">
                {update.tags.map((t) => (
                  <Link key={t} href={`/search?q=${encodeURIComponent(t)}`}>
                    <Badge tone="slate">#{t}</Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-border bg-white py-16">
          <div className="container-tight">
            <div className="mb-8">
              <p className="eyebrow">Keep reading</p>
              <h2 className="section-title mt-1">Related updates</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((u) => (
                <UpdateCard key={u.id} update={u} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}