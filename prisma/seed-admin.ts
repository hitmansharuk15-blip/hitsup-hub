import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { hashPassword } from "../lib/auth/password";

const adapter = new PrismaPg({
  connectionString: (process.env.DIRECT_URL || process.env.DATABASE_URL)!,
  ssl: { rejectUnauthorized: false },
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const accounts = [
    {
      id: "usr_admin",
      name: "Hitsup Admin",
      email: "admin@hitsup.local",
      password: "Admin@12345",
      role: "SUPER_ADMIN",
    },
    {
      id: "usr_editor",
      name: "Hitsup Editor",
      email: "editor@hitsup.local",
      password: "Editor@12345",
      role: "EDITOR",
    },
  ];

  for (const a of accounts) {
    await prisma.user.upsert({
      where: { email: a.email },
      update: {
        name: a.name,
        passwordHash: hashPassword(a.password),
        role: a.role as never,
      },
      create: {
        id: a.id,
        name: a.name,
        email: a.email,
        passwordHash: hashPassword(a.password),
        role: a.role as never,
      },
    });
  }

  console.log("Admin & Editor seeded into Supabase.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });