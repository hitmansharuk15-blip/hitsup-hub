import path from "path";
import type { Category, ContentType, DownloadItem, Update } from "@/types";
import {
  BASE_CATEGORIES,
  getAllCategoriesMerged,
  getAllContentTypesMerged,
  readCustomCategories,
} from "@/lib/store/meta-store";
import { readJsonCached } from "@/lib/store/json-cache";
const DELETED_FILE = path.join(process.cwd(), "data", "deleted-updates.json");

export type UpdateSort = "latest" | "popular" | "oldest" | "az" | "za";

const UPDATES_FILE = path.join(process.cwd(), "data", "updates.json");

const baseUpdates: Update[] = [
  { id: "u1", title: "Next.js 15 App Router: The Complete Migration Playbook", slug: "nextjs-15-app-router-playbook", excerpt: "A field-tested guide to moving a production codebase to the App Router, covering caching, streaming and Server Actions.", contentType: "TUTORIAL", categorySlug: "technology", categoryName: "Technology", tags: ["nextjs", "react", "migration"], version: "15.0", platform: "Web", publishedAt: "2026-02-18", author: { name: "A. Rahman", avatarInitials: "AR" }, featured: true, trending: true, editorsPick: true, views: 18420, downloads: 2140, status: "PUBLISHED" },
  { id: "u2", title: "Hitsup Studio 3.2 — Offline Editing Toolkit", slug: "hitsup-studio-3-2", excerpt: "Our flagship offline editor adds batch export, theme packs and a redesigned timeline.", contentType: "SOFTWARE", categorySlug: "software", categoryName: "Software", tags: ["desktop", "toolkit"], version: "3.2.0", platform: "Windows / macOS", publishedAt: "2026-02-15", author: { name: "M. Chowdhury", avatarInitials: "MC" }, featured: true, trending: false, editorsPick: false, views: 9310, downloads: 4820, fileType: "ZIP", fileSize: "184 MB", status: "PUBLISHED" },
  { id: "u3", title: "PulseNotes for Android — v6.1 APK", slug: "pulsenotes-android-v6-1", excerpt: "A minimal markdown notebook with end-to-end encrypted sync and a rebuilt editor.", contentType: "APK", categorySlug: "android-apps", categoryName: "Android Apps", tags: ["android", "notes", "apk"], version: "6.1", platform: "Android 9+", publishedAt: "2026-02-12", author: { name: "S. Karim", avatarInitials: "SK" }, featured: false, trending: true, editorsPick: true, views: 7120, downloads: 3540, fileType: "APK", fileSize: "22 MB", status: "PUBLISHED" },
  { id: "u4", title: "The 2026 Web Performance Checklist", slug: "2026-web-performance-checklist", excerpt: "42 concrete checks across Core Web Vitals, fonts, images and edge delivery.", contentType: "ARTICLE", categorySlug: "technology", categoryName: "Technology", tags: ["performance", "seo"], publishedAt: "2026-02-10", author: { name: "A. Rahman", avatarInitials: "AR" }, featured: false, trending: true, editorsPick: true, views: 6120, downloads: 0, status: "PUBLISHED" },
  { id: "u5", title: "Neon Drift — Season 4 Patch Notes", slug: "neon-drift-season-4", excerpt: "New maps, ranked ladder fixes and a full rebalance of the meta loadouts.", contentType: "ANNOUNCEMENT", categorySlug: "gaming", categoryName: "Gaming", tags: ["patch", "ranked"], version: "4.0", platform: "PC / Console", publishedAt: "2026-02-08", author: { name: "T. Hasan", avatarInitials: "TH" }, featured: false, trending: true, editorsPick: false, views: 5480, downloads: 0, status: "PUBLISHED" },
  { id: "u6", title: "Physics Formula Sheet — Class 12 (PDF)", slug: "physics-formula-sheet-class-12", excerpt: "A print-ready, one-page-per-chapter reference for the entire syllabus.", contentType: "DOCUMENT", categorySlug: "education", categoryName: "Education", tags: ["physics", "notes", "pdf"], publishedAt: "2026-02-05", author: { name: "N. Islam", avatarInitials: "NI" }, featured: false, trending: false, editorsPick: true, views: 4210, downloads: 1890, fileType: "PDF", fileSize: "3.2 MB", status: "PUBLISHED" },
  { id: "u7", title: "Build a SaaS Dashboard with Tailwind — Full Screencast", slug: "build-saas-dashboard-tailwind", excerpt: "A 90-minute walkthrough from empty repo to deployed dashboard.", contentType: "VIDEO", categorySlug: "videos", categoryName: "Videos", tags: ["tailwind", "saas"], platform: "Video", publishedAt: "2026-02-01", author: { name: "M. Chowdhury", avatarInitials: "MC" }, featured: false, trending: false, editorsPick: false, views: 3980, downloads: 0, status: "PUBLISHED" },
  { id: "u8", title: "Brand Asset Pack — Free Website Resources", slug: "brand-asset-pack", excerpt: "Icons, illustration sets and a Figma library for personal and commercial use.", contentType: "RESOURCE", categorySlug: "software", categoryName: "Software", tags: ["design", "figma", "assets"], publishedAt: "2026-01-28", author: { name: "S. Karim", avatarInitials: "SK" }, featured: false, trending: true, editorsPick: false, views: 3540, downloads: 2210, fileType: "ZIP", fileSize: "96 MB", status: "PUBLISHED" },
  { id: "u9", title: "Hitsup Archive Manager 1.4 — Secure ZIP", slug: "hitsup-archive-manager-1-4", excerpt: "A tiny, dependency-free archive tool with AES-256 encryption.", contentType: "RESOURCE", fileType: "ZIP", categorySlug: "software", categoryName: "Software", tags: ["zip", "security"], version: "1.4.0", platform: "Cross-platform", publishedAt: "2026-01-24", author: { name: "T. Hasan", avatarInitials: "TH" }, featured: false, trending: false, editorsPick: false, views: 2890, downloads: 1670, fileSize: "8 MB", status: "PUBLISHED" },
];

const baseDownloads: DownloadItem[] = [
  { id: "d1", title: "Hitsup Studio 3.2 — Offline Editing Toolkit", slug: "hitsup-studio-3-2", fileType: "ZIP", fileSize: "184 MB", downloads: 4820, categoryName: "Software" },
  { id: "d2", title: "PulseNotes for Android — v6.1", slug: "pulsenotes-android-v6-1", fileType: "APK", fileSize: "22 MB", downloads: 3540, categoryName: "Android Apps" },
  { id: "d3", title: "Brand Asset Pack — Free Resources", slug: "brand-asset-pack", fileType: "ZIP", fileSize: "96 MB", downloads: 2210, categoryName: "Software" },
  { id: "d4", title: "Next.js 15 Migration Companion Files", slug: "nextjs-15-app-router-playbook", fileType: "ZIP", fileSize: "14 MB", downloads: 2140, categoryName: "Technology" },
  { id: "d5", title: "Physics Formula Sheet — Class 12", slug: "physics-formula-sheet-class-12", fileType: "PDF", fileSize: "3.2 MB", downloads: 1890, categoryName: "Education" },
];

function readCustomUpdates(): Update[] {
  return readJsonCached<Update[]>(UPDATES_FILE, []);
}

function allUpdatesMerged(includeDrafts = false): Update[] {
  const deleted = new Set(
    readJsonCached<string[]>(DELETED_FILE, []).map((s) => s.toLowerCase())
  );
  const custom = readCustomUpdates();
  const map = new Map<string, Update>();
  for (const u of baseUpdates) map.set(u.slug, { ...u, status: u.status ?? "PUBLISHED" });
  for (const u of custom) map.set(u.slug, { ...u, status: u.status ?? "PUBLISHED" });
  const list = Array.from(map.values()).filter(
    (u) => !deleted.has(u.slug.toLowerCase())
  );
  return includeDrafts ? list : list.filter((u) => u.status !== "DRAFT");
}

function categoryWithRealCount(c: Category): Category {
  const visible = allUpdatesMerged();
  const customSlugs = new Set(readCustomCategories().map((x) => x.slug));
  const base = BASE_CATEGORIES.find((b) => b.slug === c.slug);

  const inCategory = visible
    .filter((u) => u.categorySlug === c.slug)
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));

  const latest = inCategory[0];

  if (customSlugs.has(c.slug)) {
    return {
      ...c,
      updateCount: inCategory.length,
      latestUpdatedAt: latest?.publishedAt,
      latestUpdateTitle: latest?.fileName || latest?.title,
    };
  }

  const customAdded = inCategory.filter((u) => u.id.startsWith("u_")).length;
  return {
    ...c,
    updateCount: (base?.updateCount ?? c.updateCount) + customAdded,
    latestUpdatedAt: latest?.publishedAt ?? "2026-02-18",
    latestUpdateTitle: latest?.fileName || latest?.title,
  };
}

export async function getFeaturedUpdate(): Promise<Update> {
  const list = allUpdatesMerged();
  return list.find((u) => u.featured) ?? list[0];
}

export async function getLatestUpdates(limit = 6): Promise<Update[]> {
  return [...allUpdatesMerged()]
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, limit);
}

export async function getTrendingUpdates(limit = 5): Promise<Update[]> {
  return allUpdatesMerged().filter((u) => u.trending).slice(0, limit);
}

export async function getEditorsPicks(limit = 3): Promise<Update[]> {
  return allUpdatesMerged().filter((u) => u.editorsPick).slice(0, limit);
}

export async function getPopularCategories(): Promise<Category[]> {
  return getAllCategoriesMerged()
    .map(categoryWithRealCount)
    .sort((a, b) => b.updateCount - a.updateCount);
}

export async function getPopularDownloads(limit = 5): Promise<DownloadItem[]> {
  return (await getAllDownloads()).slice(0, limit);
}

export async function getAllContentTypes() {
  return getAllContentTypesMerged();
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface UpdateFilters {
  page?: number;
  pageSize?: number;
  category?: string;
  contentType?: ContentType;
  tag?: string;
  sort?: UpdateSort;
  featured?: boolean;
  trending?: boolean;
  editorsPick?: boolean;
  search?: string;
  includeDrafts?: boolean;
  status?: "DRAFT" | "PUBLISHED";
}

export async function queryUpdates(
  filters: UpdateFilters = {}
): Promise<PaginatedResult<Update>> {
  const {
    page = 1,
    pageSize = 6,
    category,
    contentType,
    tag,
    sort = "latest",
    featured,
    trending,
    editorsPick,
    search,
    includeDrafts = false,
    status,
  } = filters;

  let list = allUpdatesMerged(
    includeDrafts || status === "DRAFT" || status === "PUBLISHED"
  );

  if (status) {
    list = list.filter((u) => (u.status ?? "PUBLISHED") === status);
  }
  if (category) list = list.filter((u) => u.categorySlug === category);
  if (contentType) list = list.filter((u) => u.contentType === contentType);
  if (tag) list = list.filter((u) => u.tags.includes(tag));
  if (featured) list = list.filter((u) => u.featured);
  if (trending) list = list.filter((u) => u.trending);
  if (editorsPick) list = list.filter((u) => u.editorsPick);
  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(
      (u) =>
        u.title.toLowerCase().includes(q) ||
        u.excerpt.toLowerCase().includes(q) ||
        (u.fileName || "").toLowerCase().includes(q) ||
        u.tags.some((t) => t.toLowerCase().includes(q)) ||
        u.categoryName.toLowerCase().includes(q)
    );
  }

  const titleOf = (u: Update) => (u.fileName || u.title).toLowerCase();

  if (sort === "popular") list.sort((a, b) => b.views - a.views);
  else if (sort === "oldest")
    list.sort((a, b) => +new Date(a.publishedAt) - +new Date(b.publishedAt));
  else if (sort === "az")
    list.sort((a, b) => titleOf(a).localeCompare(titleOf(b)));
  else if (sort === "za")
    list.sort((a, b) => titleOf(b).localeCompare(titleOf(a)));
  else list.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = list.slice(start, start + pageSize);

  return { items, page: safePage, pageSize, total, totalPages };
}

export async function getAllCategories(): Promise<Category[]> {
  return getAllCategoriesMerged().map(categoryWithRealCount);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const found = getAllCategoriesMerged().find((c) => c.slug === slug);
  return found ? categoryWithRealCount(found) : null;
}

export async function getUpdateBySlug(
  slug: string,
  includeDrafts = false
): Promise<Update | null> {
  return allUpdatesMerged(includeDrafts).find((u) => u.slug === slug) ?? null;
}

export async function getRelatedUpdates(
  slug: string,
  limit = 3
): Promise<Update[]> {
  const list = allUpdatesMerged();
  const current = list.find((u) => u.slug === slug);
  if (!current) return [];
  return list
    .filter((u) => u.slug !== slug)
    .map((u) => ({
      update: u,
      score:
        (u.categorySlug === current.categorySlug ? 2 : 0) +
        u.tags.filter((t) => current.tags.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.update);
}

export async function getAllDownloads(): Promise<DownloadItem[]> {
  const visible = allUpdatesMerged();
  const extra: DownloadItem[] = visible
    .filter((u) => u.fileType && u.fileSize && u.fileUrl)
    .map((u) => ({
      id: `dl-${u.id}`,
      title: u.fileName || u.title,
      slug: u.slug,
      fileType: u.fileType!,
      fileSize: u.fileSize!,
      downloads: u.downloads,
      categoryName: u.categoryName,
    }));
  return [...extra, ...baseDownloads].sort((a, b) => b.downloads - a.downloads);
}