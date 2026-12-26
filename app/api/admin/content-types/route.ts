import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import {
  addCustomContentType,
  getAllContentTypesMerged,
} from "@/lib/store/meta-store";

export const instant = false;

export async function GET() {
  return NextResponse.json({ contentTypes: getAllContentTypesMerged() });
}

export async function POST(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = addCustomContentType({
      label: typeof body?.label === "string" ? body.label : "",
    });

    if (result.error || !result.contentType) {
      return NextResponse.json(
        { error: result.error || "Could not add content type." },
        { status: 400 }
      );
    }

    return NextResponse.json({ contentType: result.contentType }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not add content type." }, { status: 500 });
  }
}