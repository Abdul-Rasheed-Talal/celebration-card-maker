export const dynamic = "force-static";

import type { MetadataRoute } from "next";
import { getCategories, getGuides, getTemplates } from "@/lib/api-client";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();
  const [categories, guides] = await Promise.all([getCategories(), getGuides()]);
  const templates = await Promise.all(
    categories.map(async (category) => getTemplates(category.slug)),
  );

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/invitations/`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/videos/`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/sorry/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/guides/`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/about/`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/contact/`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/privacy-policy/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/cookie-policy/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/disclaimer/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${baseUrl}/${category.slug}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const guideEntries: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const templateEntries: MetadataRoute.Sitemap = templates.flat().map((template) => ({
    url: `${baseUrl}/${template.category}/${template.id}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
    images: [`${baseUrl}${template.background}`],
  }));

  return [...staticEntries, ...categoryEntries, ...guideEntries, ...templateEntries];
}
