import { Hero } from "@/components/home/hero";
import { FeaturedShowcase } from "@/components/home/featured-showcase";
import { CategoriesSection } from "@/components/home/categories-section";
import { LatestUpdates } from "@/components/home/latest-updates";
import { TrendingSection } from "@/components/home/trending-section";
import { EditorsPicks } from "@/components/home/editors-picks";
import { PopularDownloads } from "@/components/home/popular-downloads";
import { Newsletter } from "@/components/home/newsletter";
import {
  getEditorsPicks,
  getFeaturedUpdate,
  getLatestUpdates,
  getPopularCategories,
  getPopularDownloads,
  getTrendingUpdates,
} from "@/services/updates";

export default async function HomePage() {
  const [featured, categories, latest, trending, picks, downloads] = await Promise.all([
    getFeaturedUpdate(),
    getPopularCategories(),
    getLatestUpdates(6),
    getTrendingUpdates(5),
    getEditorsPicks(3),
    getPopularDownloads(5),
  ]);

  return (
    <>
      <Hero />
      <FeaturedShowcase update={featured} />
      <CategoriesSection categories={categories} />
      <LatestUpdates updates={latest} />
      <TrendingSection updates={trending} />
      <EditorsPicks updates={picks} />
      <PopularDownloads items={downloads} />
      <Newsletter />
    </>
  );
}