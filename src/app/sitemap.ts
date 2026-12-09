import type { MetadataRoute } from "next";
import { getCachedPublishedPortfolio } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const portfolio = await getCachedPublishedPortfolio();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: portfolio.publishedAt ? new Date(portfolio.publishedAt) : new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  const projectsSection = portfolio.sections.find((s) => s.key === "projects");
  if (projectsSection?.enabled) {
    for (const item of projectsSection.items) {
      if (item.visible && item.slug) {
        entries.push({
          url: `${baseUrl}/projects/${item.slug}`,
          lastModified: portfolio.publishedAt ? new Date(portfolio.publishedAt) : new Date(),
          changeFrequency: "monthly",
          priority: 0.8,
        });
      }
    }
  }

  return entries;
}
