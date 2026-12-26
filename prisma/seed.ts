import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  ContentType,
  Role,
  PublishStatus,
  VirusScanStatus,
} from "../generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });
async function main() {
  console.log("Clearing existing data...");
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.download.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.updateFile.deleteMany();
  await prisma.updateTag.deleteMany();
  await prisma.update.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.siteSettings.deleteMany();

  console.log("Seeding categories...");
  const categoriesData = [
    { id: "c1", name: "Technology",   slug: "technology",   description: "Deep dives into the tech shaping tomorrow.", icon: "Cpu",           color: "electric" },
    { id: "c2", name: "Software",     slug: "software",     description: "Tools, utilities and desktop releases.",     icon: "AppWindow",     color: "navy" },
    { id: "c3", name: "Android Apps", slug: "android-apps", description: "Verified APKs and mobile builds.",           icon: "Smartphone",    color: "emerald" },
    { id: "c4", name: "Gaming",       slug: "gaming",       description: "Patches, mods and game guides.",             icon: "Gamepad2",      color: "electric" },
    { id: "c5", name: "Education",    slug: "education",    description: "Notes, papers and learning kits.",           icon: "GraduationCap", color: "navy" },
    { id: "c6", name: "Videos",       slug: "videos",       description: "Tutorials and screencasts.",                 icon: "PlayCircle",    color: "emerald" },
  ];
  await prisma.category.createMany({ data: categoriesData });

  console.log("Seeding authors...");
  const authorsData = [
    { id: "au1", name: "A. Rahman",    email: "a.rahman@hitsuphub.local",    role: Role.ADMIN },
    { id: "au2", name: "M. Chowdhury", email: "m.chowdhury@hitsuphub.local", role: Role.EDITOR },
    { id: "au3", name: "S. Karim",     email: "s.karim@hitsuphub.local",     role: Role.EDITOR },
    { id: "au4", name: "T. Hasan",     email: "t.hasan@hitsuphub.local",     role: Role.EDITOR },
    { id: "au5", name: "N. Islam",     email: "n.islam@hitsuphub.local",     role: Role.EDITOR },
  ];
  await prisma.user.createMany({ data: authorsData });

  console.log("Seeding tags...");
  const allTags = [
    "nextjs", "react", "migration", "desktop", "toolkit", "android", "notes",
    "apk", "performance", "seo", "patch", "ranked", "physics", "pdf",
    "tailwind", "saas", "design", "figma", "assets", "zip", "security",
  ];
  await prisma.tag.createMany({
    data: allTags.map((name) => ({
      id: `tag-${name}`,
      name,
      slug: name.toLowerCase(),
    })),
  });

  console.log("Seeding updates...");
  const updatesData = [
    { id: "u1", title: "Next.js 15 App Router: The Complete Migration Playbook", slug: "nextjs-15-app-router-playbook", excerpt: "A field-tested guide to moving a production codebase to the App Router, covering caching, streaming and Server Actions.", contentType: ContentType.TUTORIAL, categorySlug: "technology", tags: ["nextjs", "react", "migration"], version: "15.0", platform: "Web", publishedAt: "2026-02-18", authorId: "au1", featured: true, trending: true, editorsPick: true, views: 18420, downloads: 2140, fileType: "ZIP", fileSize: "14 MB" },
    { id: "u2", title: "Hitsup Studio 3.2 — Offline Editing Toolkit", slug: "hitsup-studio-3-2", excerpt: "Our flagship offline editor adds batch export, theme packs and a redesigned timeline.", contentType: ContentType.SOFTWARE, categorySlug: "software", tags: ["desktop", "toolkit"], version: "3.2.0", platform: "Windows / macOS", publishedAt: "2026-02-15", authorId: "au2", featured: true, trending: false, editorsPick: false, views: 9310, downloads: 4820, fileType: "ZIP", fileSize: "184 MB" },
    { id: "u3", title: "PulseNotes for Android — v6.1 APK", slug: "pulsenotes-android-v6-1", excerpt: "A minimal markdown notebook with end-to-end encrypted sync and a rebuilt editor.", contentType: ContentType.APK, categorySlug: "android-apps", tags: ["android", "notes", "apk"], version: "6.1", platform: "Android 9+", publishedAt: "2026-02-12", authorId: "au3", featured: false, trending: true, editorsPick: true, views: 7120, downloads: 3540, fileType: "APK", fileSize: "22 MB" },
    { id: "u4", title: "The 2026 Web Performance Checklist", slug: "2026-web-performance-checklist", excerpt: "42 concrete checks across Core Web Vitals, fonts, images and edge delivery.", contentType: ContentType.ARTICLE, categorySlug: "technology", tags: ["performance", "seo"], publishedAt: "2026-02-10", authorId: "au1", featured: false, trending: true, editorsPick: true, views: 6120, downloads: 0 },
    { id: "u5", title: "Neon Drift — Season 4 Patch Notes", slug: "neon-drift-season-4", excerpt: "New maps, ranked ladder fixes and a full rebalance of the meta loadouts.", contentType: ContentType.ANNOUNCEMENT, categorySlug: "gaming", tags: ["patch", "ranked"], version: "4.0", platform: "PC / Console", publishedAt: "2026-02-08", authorId: "au4", featured: false, trending: true, editorsPick: false, views: 5480, downloads: 0 },
    { id: "u6", title: "Physics Formula Sheet — Class 12 (PDF)", slug: "physics-formula-sheet-class-12", excerpt: "A print-ready, one-page-per-chapter reference for the entire syllabus.", contentType: ContentType.DOCUMENT, categorySlug: "education", tags: ["physics", "notes", "pdf"], publishedAt: "2026-02-05", authorId: "au5", featured: false, trending: false, editorsPick: true, views: 4210, downloads: 1890, fileType: "PDF", fileSize: "3.2 MB" },
    { id: "u7", title: "Build a SaaS Dashboard with Tailwind — Full Screencast", slug: "build-saas-dashboard-tailwind", excerpt: "A 90-minute walkthrough from empty repo to deployed dashboard.", contentType: ContentType.VIDEO, categorySlug: "videos", tags: ["tailwind", "saas"], platform: "Video", publishedAt: "2026-02-01", authorId: "au2", featured: false, trending: false, editorsPick: false, views: 3980, downloads: 0 },
    { id: "u8", title: "Brand Asset Pack — Free Website Resources", slug: "brand-asset-pack", excerpt: "Icons, illustration sets and a Figma library for personal and commercial use.", contentType: ContentType.RESOURCE, categorySlug: "software", tags: ["design", "figma", "assets"], publishedAt: "2026-01-28", authorId: "au3", featured: false, trending: true, editorsPick: false, views: 3540, downloads: 2210, fileType: "ZIP", fileSize: "96 MB" },
    { id: "u9", title: "Hitsup Archive Manager 1.4 — Secure ZIP", slug: "hitsup-archive-manager-1-4", excerpt: "A tiny, dependency-free archive tool with AES-256 encryption.", contentType: ContentType.RESOURCE, categorySlug: "software", tags: ["zip", "security"], version: "1.4.0", platform: "Cross-platform", publishedAt: "2026-01-24", authorId: "au4", featured: false, trending: false, editorsPick: false, views: 2890, downloads: 1670, fileType: "ZIP", fileSize: "8 MB" },
  ];

  const catMap = Object.fromEntries(categoriesData.map((c) => [c.slug, c.id]));

  for (const u of updatesData) {
    const categoryId = catMap[u.categorySlug];
    if (!categoryId) throw new Error(`Missing category for ${u.categorySlug}`);

    await prisma.update.create({
      data: {
        id: u.id,
        title: u.title,
        slug: u.slug,
        excerpt: u.excerpt,
        content: u.excerpt,
        contentType: u.contentType,
        status: PublishStatus.PUBLISHED,
        categoryId,
        authorId: u.authorId,
        version: u.version,
        platform: u.platform,
        fileType: u.fileType,
        fileSize: u.fileSize,
        featured: u.featured,
        trending: u.trending,
        editorsPick: u.editorsPick,
        views: u.views,
        downloads: u.downloads,
        publishedAt: new Date(u.publishedAt),
        tags: {
          create: u.tags.map((tagName) => ({
            tag: { connect: { id: `tag-${tagName}` } },
          })),
        },
      },
    });

    if (u.fileType && u.fileSize) {
      const sizeMB = parseFloat(u.fileSize.replace(/[^\d.]/g, "")) || 1;
      await prisma.updateFile.create({
        data: {
          id: `file-${u.id}`,
          updateId: u.id,
          storageKey: `seed/${u.slug}/${u.slug}.${u.fileType.toLowerCase()}`,
          originalName: `${u.slug}.${u.fileType.toLowerCase()}`,
          mimeType: u.fileType === "PDF" ? "application/pdf" : "application/octet-stream",
          fileType: u.fileType,
          fileSize: Math.round(sizeMB * 1024 * 1024),
          virusScanStatus: VirusScanStatus.CLEAN,
          isPublic: true,
        },
      });
    }
  }

  console.log("Seeding site settings...");
  await prisma.siteSettings.create({
    data: {
      id: 1,
      siteName: "HITSUP HUB",
      tagline: "Discover Beyond Updates.",
      description: "A premium digital publishing and resource-discovery platform.",
      contactEmail: "hello@hitsup-hub.example",
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });