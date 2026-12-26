import fs from "fs";
import path from "path";
import { hashPassword, verifyPassword } from "./password";
import type { SessionUser, UserRole } from "./session";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const IS_READ_ONLY = Boolean(process.env.VERCEL);

function defaultSeed(): UserRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: "usr_admin",
      name: "Hitsup Admin",
      email: "admin@hitsup.local",
      passwordHash: hashPassword("Admin@12345"),
      role: "SUPER_ADMIN",
      createdAt: now,
    },
    {
      id: "usr_editor",
      name: "Hitsup Editor",
      email: "editor@hitsup.local",
      passwordHash: hashPassword("Editor@12345"),
      role: "EDITOR",
      createdAt: now,
    },
  ];
}

function ensureStore(): UserRecord[] {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, "utf8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as UserRecord[]) : [];
    }
  } catch {
    // fall through
  }

  const seed = defaultSeed();

  if (!IS_READ_ONLY) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(USERS_FILE, JSON.stringify(seed, null, 2), "utf8");
    } catch {
      // ignore write errors
    }
  }

  return seed;
}

function saveUsers(users: UserRecord[]) {
  if (IS_READ_ONLY) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
  } catch {
    // ignore
  }
}

export function toSessionUser(u: UserRecord): SessionUser {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

export function listUsers(): Omit<UserRecord, "passwordHash">[] {
  return ensureStore().map(({ passwordHash: _pw, ...rest }) => rest);
}

export function findUserByEmail(email: string): UserRecord | null {
  const users = ensureStore();
  const target = email.trim().toLowerCase();
  return users.find((u) => u.email.toLowerCase() === target) ?? null;
}

export function findUserById(id: string): UserRecord | null {
  const users = ensureStore();
  return users.find((u) => u.id === id) ?? null;
}

export function authenticateUser(
  email: string,
  password: string
): UserRecord | null {
  const user = findUserByEmail(email);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return user;
}

export function createUser(input: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}): { user?: UserRecord; error?: string } {
  const users = ensureStore();
  const email = input.email.trim().toLowerCase();

  if (users.some((u) => u.email.toLowerCase() === email)) {
    return { error: "An account with this email already exists." };
  }

  const record: UserRecord = {
    id: `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    email,
    passwordHash: hashPassword(input.password),
    role: input.role ?? "USER",
    createdAt: new Date().toISOString(),
  };

  users.push(record);
  saveUsers(users);
  return { user: record };
}