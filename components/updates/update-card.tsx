import Link from "next/link";
import {
  Cpu,
  AppWindow,
  Smartphone,
  Gamepad2,
  PlayCircle,
  FileText,
  Download,
  Eye,
  Clock,
  Music,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BookmarkButton } from "@/components/updates/bookmark-button";
import {
  cleanAudioTitle,
  formatCompact,
  formatDate,
  isAudioType,
} from "@/lib/utils";
import type { Update } from "@/types";

const typeMeta: Record<
  string,
  { icon: LucideIcon; gradient: string; accent: string; label: string }
> = {
  ARTICLE: { icon: FileText, gradient: "from-ink via-navy to-slate-700", accent: "bg-electric", label: "Article" },
  SOFTWARE: { icon: AppWindow, gradient: "from-electric via-indigo to-navy", accent: "bg-indigo", label: "Software" },
  APK: { icon: Smartphone, gradient: "from-jade via-emerald to-teal-800", accent: "bg-emerald", label: "APK" },
  VIDEO: { icon: PlayCircle, gradient: "from-coral via-rose-600 to-amber-600", accent: "bg-coral", label: "Video" },
  DOCUMENT: { icon: FileText, gradient: "from-slate-700 via-slate-800 to-ink", accent: "bg-slate-600", label: "Document" },
  RESOURCE: { icon: Download, gradient: "from-plum via-indigo to-navy", accent: "bg-plum", label: "Resource" },
  TUTORIAL: { icon: Cpu, gradient: "from-electric via-sky-500 to-indigo", accent: "bg-electric", label: "Tutorial" },
  ANNOUNCEMENT: { icon: Gamepad2, gradient: "from-amber-500 via-coral to-rose-600", accent: "bg-amber", label: "Announcement" },
  AUDIO: { icon: Music, gradient: "from-plum via-indigo to-fuchsia-700", accent: "bg-plum", label: "Audio" },
  MUSIC: { icon: Music, gradient: "from-plum via-indigo to-fuchsia-700", accent: "bg-plum", label: "Music" },
};

function getMeta(update: Update) {
  const ct = String(update.contentType || "").toUpperCase();
  const audio = isAudioType(update.contentType, update.fileType);

  if (audio) {
    return {
      icon: Music,
      gradient: "from-plum via-indigo to-fuchsia-700",
      accent: "bg-plum",
      label: ct === "MUSIC" ? "Music" : "Audio",
      isAudio: true,
    };
  }

  const found = typeMeta[ct] ?? {
    icon: FileText,
    gradient: "from-ink via-navy to-slate-700",
    accent: "bg-electric",
    label: ct.replace(/_/g, " ") || "Update",
  };
  return { ...found, isAudio: false };
}

export function UpdateCard({ update }: { update: Update }) {
  const meta = getMeta(update);
  const Icon = meta.icon;
  const songName = cleanAudioTitle(update.fileName || update.title);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-electric/35 hover:shadow-card-hover">
      <div className="relative">
        <Link
          href={`/updates/${update.slug}`}
          className="relative block aspect-[16/10] overflow-hidden"
        >
          {update.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={update.thumbnailUrl}
              alt={update.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${meta.gradient} px-4 text-center`}
            >
              <div className="relative grid h-14 w-14 place-items-center rounded-2xl bg-white/15 backdrop-blur">
                <Icon className="h-7 w-7 text-white" />
                {meta.isAudio && (
                  <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-emerald text-white">
                    <PlayCircle className="h-4 w-4 fill-current" />
                  </span>
                )}
              </div>
              {meta.isAudio && (
                <p className="mt-3 max-w-[90%] truncate font-heading text-sm font-bold text-white">
                  {songName}
                </p>
              )}
            </div>
          )}

          <div className="absolute left-3 top-3 flex gap-1.5">
            <Badge tone="white">
              {meta.isAudio ? <Music className="h-3 w-3" /> : null} {meta.label}
            </Badge>
            {update.featured && (
              <Badge tone="white" className="bg-amber/20 text-amber">
                ★ Featured
              </Badge>
            )}
          </div>
        </Link>

        <div className="absolute right-3 top-3 z-10">
          <BookmarkButton slug={update.slug} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className={`h-1.5 w-1.5 rounded-full ${meta.accent}`} />
          <span className="font-semibold text-electric">{update.categoryName}</span>
          {meta.isAudio ? (
            <>
              <span aria-hidden>·</span>
              <span className="font-mono text-plum">{update.fileType || "MP3"}</span>
            </>
          ) : update.version ? (
            <>
              <span aria-hidden>·</span>
              <span className="font-mono">v{update.version}</span>
            </>
          ) : null}
        </div>

        <h3 className="mt-2 font-heading text-base font-bold leading-snug text-navy transition-colors group-hover:text-electric">
          <Link href={`/updates/${update.slug}`}>
            {meta.isAudio ? songName : update.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {update.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />{" "}
            {formatDate(update.publishedAt)}
          </span>
          <span className="inline-flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5 text-slate-400" />{" "}
              {formatCompact(update.views)}
            </span>
            {update.downloads > 0 && (
              <span className="inline-flex items-center gap-1">
                <Download className="h-3.5 w-3.5 text-emerald" />{" "}
                {formatCompact(update.downloads)}
              </span>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}