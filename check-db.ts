import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const p = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL! }),
});

async function main() {
  console.log("categories :", await p.category.count());
  console.log("updates    :", await p.update.count());
  console.log("users      :", await p.user.count());
  console.log("tags       :", await p.tag.count());
  console.log("updateFiles:", await p.updateFile.count());
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await p.$disconnect();
  });