import { NextResponse } from "next/server";
import { createUser, toSessionUser } from "@/lib/auth/store";
import { setSessionCookie } from "@/lib/auth/session";

export const instant = false;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }
    if (!/[0-9]/.test(password) || !/[A-Z]/.test(password)) {
      return NextResponse.json(
        { error: "Password must contain at least one uppercase letter and one number." },
        { status: 400 }
      );
    }

    const result = await createUser({ name, email, password, role: "USER" });
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Could not create account." },
        { status: 409 }
      );
    }

    const user = toSessionUser(result.user);
    await setSessionCookie(user);

    return NextResponse.json({ user }, { status: 201 });
  } catch (e) {
    console.error("register error:", e);
    return NextResponse.json(
      { error: "Something went wrong while creating your account." },
      { status: 500 }
    );
  }
}