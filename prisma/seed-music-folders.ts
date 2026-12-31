import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: (process.env.DIRECT_URL || process.env.DATABASE_URL)!,
  ssl: { rejectUnauthorized: false },
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const music = await prisma.category.upsert({
    where: { slug: "music" },
    update: {},
    create: {
      id: "c_music",
      name: "Music",
      slug: "music",
      description: "Music updates and playlists.",
      icon: "Music",
      color: "electric",
    },
  });

  const subfolders = [
    { id: "c_tamil_music", name: "Tamil Music", slug: "tamil-music", description: "Tamil songs and playlists." },
    { id: "c_hindi_music", name: "Hindi Music", slug: "hindi-music", description: "Hindi songs and playlists." },
  ];

  for (const s of subfolders) {
    await prisma.category.upsert({
      where: { slug: s.slug },
      update: { parentId: music.id, name: s.name, description: s.description, icon: "Music", color: "electric" },
      create: {
        id: s.id,
        name: s.name,
        slug: s.slug,
        description: s.description,
        icon: "Music",
        color: "electric",
        parentId: music.id,
      },
    });
  }

  console.log("Music sub-folders ready: Tamil Music, Hindi Music");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());