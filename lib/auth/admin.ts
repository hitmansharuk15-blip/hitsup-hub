import { redirect } from "next/navigation";
import { getSession } from "./session";

export const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;

export async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/admin");
  }

  const allowed = ADMIN_ROLES as readonly string[];
  if (!allowed.includes(session.user.role)) {
    redirect("/login?next=/admin");
  }

  return session.user;
}