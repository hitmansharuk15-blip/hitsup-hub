import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

/** Relative time: "0 min ago", "5 mins ago", "2 hrs ago", "3 days ago" */
export function formatTimeAgo(date?: Date | string | null): string {
  if (!date) return "Recently";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "Recently";

  // Avoid unstable new Date() during server prerender
  if (typeof window === "undefined") {
    return formatDate(d);
  }

  const now = new Date();
  const diffMs = Math.max(0, now.getTime() - d.getTime());
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return "0 min ago";
  if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? "" : "s"} ago`;
  if (diffHr < 24) return `${diffHr} hr${diffHr === 1 ? "" : "s"} ago`;
  if (diffDay < 30) return `${diffDay} day${diffDay === 1 ? "" : "s"} ago`;
  return formatDate(d);
}

export function formatCompact(n: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

/** Turns "1798130692580-yfftj-manmatha-raasa.mp3" into "Manmatha Raasa" */
export function cleanAudioTitle(raw?: string, fallback = "Untitled Song"): string {
  if (!raw) return fallback;
  let name = raw.split("/").pop() || raw;
  name = name.replace(/\.[^.]+$/, "");
  name = name.replace(/^\d{10,}-[a-z0-9]{3,6}-/i, "");
  name = name.replace(/[-_]+/g, " ").trim();
  if (!name) return fallback;
  return name
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function isAudioType(contentType?: string, fileType?: string): boolean {
  const ct = (contentType || "").toUpperCase();
  const ft = (fileType || "").toUpperCase();
  if (["MP3", "WAV", "M4A", "OGG", "AAC", "FLAC"].includes(ft)) return true;
  return (
    ct === "AUDIO" ||
    ct === "MUSIC" ||
    ct === "SONG" ||
    ct === "SONGS" ||
    ct.includes("AUDIO") ||
    ct.includes("MUSIC")
  );
}
/** Build nested category URL: parent child → /categories/music/tamil-music */
export function categoryHref(slug: string, parentSlug?: string | null): string {
  return parentSlug
    ? `/categories/${parentSlug}/${slug}`
    : `/categories/${slug}`;
}