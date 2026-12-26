import { NextResponse } from "next/server";
import { authenticateUser, toSessionUser } from "@/lib/auth/store";
import { setSessionCookie } from "@/lib/auth/session";

export const instant = false;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const record = await authenticateUser(email, password);
    if (!record) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user = toSessionUser(record);
    await setSessionCookie(user);

    return NextResponse.json({ user });
  } catch (e) {
    console.error("login error:", e);
    return NextResponse.json(
      { error: "Something went wrong while signing in." },
      { status: 500 }
    );
  }
}