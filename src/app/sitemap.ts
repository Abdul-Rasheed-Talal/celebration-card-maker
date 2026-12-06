import type { MetadataRoute } from "next";
import { getCategories, getGuides, getTemplates } from "@/lib/api-client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";
  const [categories, guides] = await Promise.all([getCategories(), getGuides()]);
  const templates = await Promise.all(
    categories.map(async (category) => getTemplates(category.slug)),
  );
  const staticPaths = [
    "",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/guides",
  ];

  return [
    ...staticPaths.map((path) => ({ url: new URL(path, baseUrl).toString() })),
    ...categories.map((category) => ({
      url: new URL(`/${category.slug}`, baseUrl).toString(),
    })),
    ...guides.map((guide) => ({
      url: new URL(`/guides/${guide.slug}`, baseUrl).toString(),
    })),
    ...templates.flat().map((template) => ({
      url: new URL(`/${template.category}/${template.id}`, baseUrl).toString(),
      images: [new URL(template.background, baseUrl).toString()],
    })),
  ];
}
