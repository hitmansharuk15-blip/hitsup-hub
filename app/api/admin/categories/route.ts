import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import {
  addCustomCategory,
  getAllCategoriesMerged,
} from "@/lib/store/meta-store";

export const instant = false;

export async function GET() {
  return NextResponse.json({ categories: getAllCategoriesMerged() });
}

export async function POST(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = addCustomCategory({
      name: typeof body?.name === "string" ? body.name : "",
      description: typeof body?.description === "string" ? body.description : "",
      icon: typeof body?.icon === "string" ? body.icon : "Folder",
      color: typeof body?.color === "string" ? body.color : "electric",
    });

    if (result.error || !result.category) {
      return NextResponse.json(
        { error: result.error || "Could not add category." },
        { status: 400 }
      );
    }

    return NextResponse.json({ category: result.category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not add category." }, { status: 500 });
  }
}   