"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import { broadcastUpdate } from "@/lib/live/bus";
import type { Category, ContentTypeOption } from "@/types";

const VALID_CONTENT_TYPES = new Set<string>([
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

async function ensureAdmin() {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return false;
  }
  return true;
}

export async function createCategoryAction(input: {
  name: string;
  description?: string;
  parentSlug?: string;
}): Promise<{ category?: Category; error?: string }> {
  if (!(await ensureAdmin())) return { error: "Unauthorized." };

  const name = input.name.trim();
  if (!name) return { error: "Category name is required." };

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  if (!slug) return { error: "Invalid category name." };

  try {
    const existing = await prisma.category.findFirst({
      where: {
        OR: [{ slug }, { name }],
      },
    });

    if (existing) {
      return { error: "A category with this name already exists." };
    }

    // Resolve parent category (optional)
    let parentId: string | null = null;
    let icon = "Folder";
    let color = "electric";

    if (input.parentSlug) {
      const parent = await prisma.category.findUnique({
        where: { slug: input.parentSlug },
      });

      if (parent) {
        parentId = parent.id;
        // Inherit music icon for subfolders under Music
        if (input.parentSlug === "music" || parent.icon === "Music") {
          icon = "Music";
          color = "electric";
        } else {
          icon = parent.icon || "Folder";
          color = parent.color || "electric";
        }
      }
    }

    const created = await prisma.category.create({
      data: {
        name,
        slug,
        description:
          input.description?.trim() || `${name} updates and resources.`,
        icon,
        color,
        ...(parentId ? { parentId } : {}),
      },
    });

    const category: Category = {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description,
      icon: created.icon,
      color: created.color,
      updateCount: 0,
    };

    revalidatePath("/admin/categories");
    revalidatePath("/admin/updates/new");
    revalidatePath("/admin/updates");
    revalidatePath("/categories");
    revalidatePath("/categories/music");
    if (input.parentSlug) {
      revalidatePath(`/categories/${input.parentSlug}`);
    }
    revalidatePath("/updates");
    revalidatePath("/");

    broadcastUpdate();

    return { category };
  } catch (err: unknown) {
    return {
      error:
        err instanceof Error ? err.message : "Could not add category.",
    };
  }
}

export async function createContentTypeAction(input: {
  label: string;
}): Promise<{ contentType?: ContentTypeOption; error?: string }> {
  if (!(await ensureAdmin())) return { error: "Unauthorized." };

  const label = input.label.trim();
  if (!label) return { error: "Content type label is required." };

  const value = label
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/(^_|_$)/g, "");

  if (!value) return { error: "Invalid content type." };

  // Prisma uses a strict Postgres enum for ContentType.
  // Allow only the built-in values that exist in the database enum.
  if (!VALID_CONTENT_TYPES.has(value)) {
    return {
      error:
        "Custom content types are not supported in the cloud database yet. Please use one of the built-in types: Article, Software, APK, Video, Document, Resource, Tutorial, Announcement, Audio, Music.",
    };
  }

  const prettyLabel = label
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

  return {
    contentType: {
      value,
      label: prettyLabel,
    },
  };
}