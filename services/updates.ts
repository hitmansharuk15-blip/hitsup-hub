import { prisma } from "@/lib/prisma";
import type { Category, ContentType, DownloadItem, Update } from "@/types";

export type UpdateSort = "latest" | "popular" | "oldest" | "az" | "za";

export interface CategoryWithChildren extends Category {
  parentSlug?: string | null;
  children?: Category[];
}

function mapCategory(
  c: {
    id: string;
    name: string;
    slug: string;
    description: string;
    icon: string;
    color: string;
  },
  updateCount = 0
): CategoryWithChildren {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    icon: c.icon,
    color: c.color,
    updateCount,
    parentSlug: null,
    children: [],
  };
}

type DbUpdate = Awaited<ReturnType<typeof prisma.update.findFirst>>;

function mapUpdate(
  u: NonNullable<DbUpdate> & {
    category?: {
      name: string;
      slug: string;
      parent?: { slug: string } | null;
    } | null;
    author?: { name: string | null } | null;
    tags?: { tag: { name: string } }[];
    files?: {
      originalName: string;
      fileType: string;
      fileSize: number;
      storageKey: string;
    }[];
  }
): Update {
  const firstFile = u.files?.[0];
  const initials = (u.author?.name ?? "AD")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return {
    id: u.id,
    title: u.title,
    slug: u.slug,
    excerpt: u.excerpt,
    content: u.content ?? undefined,
    contentType: u.contentType as ContentType,
    categorySlug: u.category?.slug ?? "general",
    categoryName: u.category?.name ?? "General",
    categoryParentSlug: u.category?.parent?.slug ?? null, // ✅ NEW
    tags: (u.tags ?? []).map((t) => t.tag.name),
    version: u.version ?? undefined,
    platform: u.platform ?? undefined,
    publishedAt: (u.publishedAt ?? u.createdAt).toISOString(),
    author: {
      name: u.author?.name ?? "Hitsup Team",
      avatarInitials: initials,
    },
    featured: u.featured,
    trending: u.trending,
    editorsPick: u.editorsPick,
    views: u.views,
    downloads: u.downloads,
    fileType: firstFile?.fileType ?? u.fileType ?? undefined,
    fileSize: firstFile
      ? `${Math.max(1, Math.round(firstFile.fileSize / 1024 / 1024))} MB`
      : u.fileSize ?? undefined,
    fileName: firstFile?.originalName ?? undefined,
    thumbnailUrl: u.thumbnailUrl ?? undefined,
    fileUrl: firstFile?.storageKey ?? undefined,
    status: u.status as Update["status"],
  };
}

const UPDATE_INCLUDE = {
  category: {
    select: {
      name: true,
      slug: true,
      parent: { select: { slug: true } },
    },
  },
  author: { select: { name: true } },
  tags: { include: { tag: { select: { name: true } } } },
  files: {
    select: {
      originalName: true,
      fileType: true,
      fileSize: true,
      storageKey: true,
    },
  },
} as const;

export async function getFeaturedUpdate(): Promise<Update | null> {
  const u =
    (await prisma.update.findFirst({
      where: { status: "PUBLISHED", featured: true },
      include: UPDATE_INCLUDE,
      orderBy: { publishedAt: "desc" },
    })) ??
    (await prisma.update.findFirst({
      where: { status: "PUBLISHED" },
      include: UPDATE_INCLUDE,
      orderBy: { publishedAt: "desc" },
    }));
  return u ? mapUpdate(u as never) : null;
}

export async function getLatestUpdates(limit = 6): Promise<Update[]> {
  const rows = await prisma.update.findMany({
    where: { status: "PUBLISHED" },
    include: UPDATE_INCLUDE,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return rows.map((r) => mapUpdate(r as never));
}

export async function getTrendingUpdates(limit = 5): Promise<Update[]> {
  const rows = await prisma.update.findMany({
    where: { status: "PUBLISHED", trending: true },
    include: UPDATE_INCLUDE,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return rows.map((r) => mapUpdate(r as never));
}

export async function getEditorsPicks(limit = 3): Promise<Update[]> {
  const rows = await prisma.update.findMany({
    where: { status: "PUBLISHED", editorsPick: true },
    include: UPDATE_INCLUDE,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return rows.map((r) => mapUpdate(r as never));
}

/**
 * Returns ALL categories (top-level + children) with parentSlug & children populated.
 * Public pages should filter `!c.parentSlug` to display only top-level cards.
 */
export async function getAllCategories(): Promise<CategoryWithChildren[]> {
  const rows = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { updates: true } },
      parent: { select: { slug: true } },
      children: {
        orderBy: { name: "asc" },
        include: { _count: { select: { updates: true } } },
      },
    },
  });

  return rows.map((c) => {
    const children = c.children.map((ch) => ({
      ...mapCategory(ch, ch._count.updates),
      parentSlug: c.slug,
    }));

    const totalCount =
      c._count.updates + children.reduce((sum, ch) => sum + ch.updateCount, 0);

    return {
      ...mapCategory(c, totalCount),
      parentSlug: c.parent?.slug ?? null,
      children,
    };
  });
}

/** Homepage "Popular categories" — top-level only, with aggregated counts */
export async function getPopularCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    where: { parentId: null },
    include: {
      _count: { select: { updates: true } },
      children: { include: { _count: { select: { updates: true } } } },
    },
  });

  const mapped = rows.map((c) => {
    const childCount = c.children.reduce((s, ch) => s + ch._count.updates, 0);
    return mapCategory(c, c._count.updates + childCount);
  });

  return mapped.sort((a, b) => b.updateCount - a.updateCount);
}

export async function getCategoryBySlug(
  slug: string
): Promise<CategoryWithChildren | null> {
  const c = await prisma.category.findUnique({
    where: { slug },
    include: {
      _count: { select: { updates: true } },
      parent: { select: { slug: true } },
      children: {
        orderBy: { name: "asc" },
        include: { _count: { select: { updates: true } } },
      },
    },
  });

  if (!c) return null;

  const children = c.children.map((ch) => ({
    ...mapCategory(ch, ch._count.updates),
    parentSlug: c.slug,
  }));

  const totalCount =
    c._count.updates + children.reduce((sum, ch) => sum + ch.updateCount, 0);

  return {
    ...mapCategory(c, totalCount),
    parentSlug: c.parent?.slug ?? null,
    children,
  };
}

export async function getUpdateBySlug(
  slug: string,
  includeDrafts = false
): Promise<Update | null> {
  const u = await prisma.update.findUnique({
    where: { slug },
    include: UPDATE_INCLUDE,
  });
  if (!u) return null;
  if (!includeDrafts && u.status === "DRAFT") return null;
  return mapUpdate(u as never);
}

export async function getRelatedUpdates(
  slug: string,
  limit = 3
): Promise<Update[]> {
  const current = await prisma.update.findUnique({
    where: { slug },
    include: { tags: { include: { tag: true } } },
  });
  if (!current) return [];

  const tagIds = current.tags.map((t) => t.tagId);
  const rows = await prisma.update.findMany({
    where: {
      status: "PUBLISHED",
      slug: { not: slug },
      OR: [
        { categoryId: current.categoryId },
        ...(tagIds.length > 0
          ? [{ tags: { some: { tagId: { in: tagIds } } } }]
          : []),
      ],
    },
    include: UPDATE_INCLUDE,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return rows.map((r) => mapUpdate(r as never));
}

export async function getAllDownloads(): Promise<DownloadItem[]> {
  const rows = await prisma.update.findMany({
    where: { status: "PUBLISHED" },
    include: UPDATE_INCLUDE,
    orderBy: { downloads: "desc" },
  });
  return rows
    .filter((r) => r.files && r.files.length > 0)
    .map((r) => {
      const f = r.files[0];
      return {
        id: `dl-${r.id}`,
        title: f.originalName || r.title,
        slug: r.slug,
        fileType: f.fileType,
        fileSize: `${Math.max(1, Math.round(f.fileSize / 1024 / 1024))} MB`,
        downloads: r.downloads,
        categoryName: r.category?.name ?? "General",
      };
    })
    .sort((a, b) => b.downloads - a.downloads);
}

export async function getPopularDownloads(limit = 5): Promise<DownloadItem[]> {
  return (await getAllDownloads()).slice(0, limit);
}

export async function getAllContentTypes() {
  const types = new Set<string>([
    "ARTICLE",
    "SOFTWARE",
    "APK",
    "VIDEO",
    "DOCUMENT",
    "RESOURCE",
    "TUTORIAL",
    "ANNOUNCEMENT",
    "AUDIO",
    "MUSIC",
  ]);
  const rows = await prisma.update.findMany({
    select: { contentType: true },
    distinct: ["contentType"],
  });
  for (const r of rows) types.add(r.contentType);
  return Array.from(types).map((v) => ({
    value: v,
    label: v.replace(/_/g, " "),
  }));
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
  /** When true (default), a parent category filter also includes its sub-folders. */
  includeSubcategories?: boolean; // ✅ NEW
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
    includeSubcategories = true, // ✅ NEW
  } = filters;

  const where: Record<string, unknown> = {};

  if (status) where.status = status;
  else if (!includeDrafts) where.status = "PUBLISHED";

  if (category) {
    if (includeSubcategories) {
      // Parent page / /updates filter: include songs in sub-folders
      where.category = {
        OR: [{ slug: category }, { parent: { slug: category } }],
      };
    } else {
      // Category detail page: direct songs only
      where.category = { slug: category };
    }
  }

  if (contentType) where.contentType = contentType;
  if (tag) where.tags = { some: { tag: { slug: tag.toLowerCase() } } };
  if (featured) where.featured = true;
  if (trending) where.trending = true;
  if (editorsPick) where.editorsPick = true;

  if (search) {
    const q = search.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { excerpt: { contains: q, mode: "insensitive" } },
      { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  const orderBy =
    sort === "popular"
      ? { views: "desc" as const }
      : sort === "oldest"
      ? { publishedAt: "asc" as const }
      : sort === "az"
      ? { title: "asc" as const }
      : sort === "za"
      ? { title: "desc" as const }
      : { publishedAt: "desc" as const };

  const total = await prisma.update.count({ where: where as never });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const skip = (safePage - 1) * pageSize;

  const rows = await prisma.update.findMany({
    where: where as never,
    include: UPDATE_INCLUDE,
    orderBy,
    skip,
    take: pageSize,
  });

  return {
    items: rows.map((r) => mapUpdate(r as never)),
    page: safePage,
    pageSize,
    total,
    totalPages,
  };
} 