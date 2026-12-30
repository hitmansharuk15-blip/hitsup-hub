import "dotenv/config";
import fs from "fs";
import path from "path";
import { hashPassword } from "../lib/auth/password";

const args = process.argv.slice(2);
const newEmail = args[0];
const newPassword = args[1];
const whichUser = args[2] || "admin"; // "admin" | "editor" | "all"

if (!newEmail || !newPassword) {
  console.error(
    "Usage: npx tsx scripts/change-admin.ts <new-email> <new-password> [admin|editor|all]"
  );
  process.exit(1);
}

if (newPassword.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

if (!/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
  console.error(
    "For consistency with the register form, include at least 1 uppercase letter and 1 number."
  );
  process.exit(1);
}

if (!/^\S+@\S+\.\S+$/.test(newEmail)) {
  console.error("Please enter a valid email address.");
  process.exit(1);
}

const USERS_FILE = path.join(process.cwd(), "data", "users.json");

if (!fs.existsSync(USERS_FILE)) {
  console.error("data/users.json not found. Start the app once to create it.");
  process.exit(1);
}

const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8")) as any[];

const targetEmailMatch =
  whichUser === "admin"
    ? (u: any) =>
        u.role === "SUPER_ADMIN" || u.id === "usr_admin" || u.email === "admin@hitsup.local"
    : whichUser === "editor"
    ? (u: any) =>
        u.role === "EDITOR" || u.id === "usr_editor" || u.email === "editor@hitsup.local"
    : (_u: any) => true;

let changed = 0;

for (const u of users) {
  if (targetEmailMatch(u)) {
    const oldEmail = u.email;
    u.email = newEmail.trim().toLowerCase();
    u.passwordHash = hashPassword(newPassword);
    console.log(`✅ Updated: ${oldEmail} → ${u.email}`);
    changed++;
  }
}

if (changed === 0) {
  console.error(`No matching ${whichUser} user found in data/users.json.`);
  process.exit(1);
}

fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");

console.log(`\n✅ ${changed} user(s) updated.`);
console.log(`\nNew login:\n  Email:    ${newEmail}\n  Password: ${newPassword}`);
console.log("\nNext steps:");
console.log("  1. git add -f data/users.json");
console.log('  2. git commit -m "Change admin credentials"');
console.log("  3. git push");
console.log("  4. Redeploy on Vercel (Deployments → latest → ⋯ → Redeploy)");