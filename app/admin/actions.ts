import path from "path";
import type { Category, ContentTypeOption } from "@/types";
import { readJsonCached, writeJsonCached } from "@/lib/store/json-cache";

const DATA_DIR = path.join(process.cwd(), "data");
const CATEGORIES_FILE = path.join(DATA_DIR, "categories.json");
const CONTENT_TYPES_FILE = path.join(DATA_DIR, "content-types.json");

export const BASE_CATEGORIES: Category[] = [
  { id: "c1", name: "Technology",   slug: "technology",   description: "Deep dives into the tech shaping tomorrow.", icon: "Cpu",           color: "electric", updateCount: 128 },
  { id: "c2", name: "Software",     slug: "software",     description: "Tools, utilities and desktop releases.",     icon: "AppWindow",     color: "navy",     updateCount: 96 },
  { id: "c3", name: "Android Apps", slug: "android-apps", description: "Verified APKs and mobile builds.",           icon: "Smartphone",    color: "emerald",  updateCount: 74 },
  { id: "c4", name: "Gaming",       slug: "gaming",       description: "Patches, mods and game guides.",             icon: "Gamepad2",      color: "electric", updateCount: 61 },
  { id: "c5", name: "Education",    slug: "education",    description: "Notes, papers and learning kits.",           icon: "GraduationCap", color: "navy",     updateCount: 45 },
  { id: "c6", name: "Videos",       slug: "videos",       description: "Tutorials and screencasts.",                 icon: "PlayCircle",    color: "emerald",  updateCount: 32 },
];

export const BASE_CONTENT_TYPES: ContentTypeOption[] = [
  { value: "ARTICLE", label: "Article" },
  { value: "SOFTWARE", label: "Software" },
  { value: "APK", label: "Android APK" },
  { value: "VIDEO", label: "Video" },
  { value: "DOCUMENT", label: "Document" },
  { value: "RESOURCE", label: "Resource" },
  { value: "TUTORIAL", label: "Tutorial" },
  { value: "ANNOUNCEMENT", label: "Announcement" },
];

export function readCustomCategories(): Category[] {
  return readJsonCached<Category[]>(CATEGORIES_FILE, []);
}

export function getAllCategoriesMerged(): Category[] {
  const custom = readCustomCategories();
  const map = new Map<string, Category>();
  for (const c of BASE_CATEGORIES) map.set(c.slug, c);
  for (const c of custom) map.set(c.slug, c);
  return Array.from(map.values());
}

export function addCustomCategory(input: {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}): { category?: Category; error?: string } {
  const name = input.name.trim();
  if (!name) return { error: "Category name is required." };

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  if (!slug) return { error: "Invalid category name." };

  const all = getAllCategoriesMerged();
  if (all.some((c) => c.slug === slug)) {
    return { error: "A category with this name already exists." };
  }

  const record: Category = {
    id: `cat_${Date.now().toString(36)}`,
    name,
    slug,
    description: input.description?.trim() || `${name} updates and resources.`,
    icon: input.icon || "Folder",
    color: input.color || "electric",
    updateCount: 0,
  };

  const custom = readCustomCategories();
  custom.push(record);
  writeJsonCached(CATEGORIES_FILE, custom);

  return { category: record };
}

export function readCustomContentTypes(): ContentTypeOption[] {
  return readJsonCached<ContentTypeOption[]>(CONTENT_TYPES_FILE, []);
}

export function getAllContentTypesMerged(): ContentTypeOption[] {
  const custom = readCustomContentTypes();
  const map = new Map<string, ContentTypeOption>();
  for (const t of BASE_CONTENT_TYPES) map.set(t.value, t);
  for (const t of custom) map.set(t.value, t);
  return Array.from(map.values());
}

export function addCustomContentType(input: {
  label: string;
}): { contentType?: ContentTypeOption; error?: string } {
  const label = input.label.trim();
  if (!label) return { error: "Content type label is required." };

  const value = label
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/(^_|_$)/g, "");

  if (!value) return { error: "Invalid content type." };

  const all = getAllContentTypesMerged();
  if (all.some((t) => t.value === value)) {
    return { error: "This content type already exists." };
  }

  const record: ContentTypeOption = { value, label };
  const custom = readCustomContentTypes();
  custom.push(record);
  writeJsonCached(CONTENT_TYPES_FILE, custom);

  return { contentType: record };
}