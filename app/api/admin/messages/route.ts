import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ADMIN_ROLES } from "@/lib/auth/admin";
import {
  deleteMessage,
  readMessages,
  updateMessageStatus,
} from "@/lib/store/messages-store";

export const instant = false;

export async function POST(request: Request) {
  const session = await getSession();
  const allowed = ADMIN_ROLES as readonly string[];
  if (!session || !allowed.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id : "";
    const action = typeof body?.action === "string" ? body.action : "";

    if (!id) {
      return NextResponse.json({ error: "Message id required." }, { status: 400 });
    }

    if (action === "mark-read") {
      updateMessageStatus(id, "READ");
    } else if (action === "mark-replied") {
      updateMessageStatus(id, "REPLIED");
    } else if (action === "delete") {
      deleteMessage(id);
    } else {
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    }

    return NextResponse.json({ ok: true, messages: readMessages() });
  } catch {
    return NextResponse.json({ error: "Action failed." }, { status: 500 });
  }
}