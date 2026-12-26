"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import {
  addCustomCategory,
  addCustomContentType,
} from "@/lib/store/meta-store";
import { broadcastUpdate } from "@/lib/live/bus";
import type { Category, ContentTypeOption } from "@/types";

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
}): Promise<{ category?: Category; error?: string }> {
  if (!(await ensureAdmin())) return { error: "Unauthorized." };

  const result = addCustomCategory({
    name: input.name,
    description: input.description,
    icon: "Folder",
    color: "electric",
  });

  if (result.error || !result.category) {
    return { error: result.error || "Could not add category." };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/admin/updates/new");
  revalidatePath("/admin/updates");
  revalidatePath("/categories");
  revalidatePath("/updates");
  revalidatePath("/");

  // Instant update for open public pages (no refresh)
  broadcastUpdate();

  return { category: result.category };
}

export async function createContentTypeAction(input: {
  label: string;
}): Promise<{ contentType?: ContentTypeOption; error?: string }> {
  if (!(await ensureAdmin())) return { error: "Unauthorized." };

  const result = addCustomContentType({ label: input.label });
  if (result.error || !result.contentType) {
    return { error: result.error || "Could not add content type." };
  }

  revalidatePath("/admin/updates/new");
  revalidatePath("/admin/updates");
  revalidatePath("/updates");
  revalidatePath("/");

  // Instant update for open public pages (no refresh)
  broadcastUpdate();

  return { contentType: result.contentType };
}