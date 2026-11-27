import type { MetadataRoute } from "next";
import { projects } from "@/lib/content/projects";
import { SITE_URL } from "@/lib/seo";

// /sitemap.xml: every indexable page (the design guidelines page is kept out).
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/coffees", priority: 0.9 },
    { path: "/origins", priority: 0.9 },
    { path: "/about", priority: 0.8 },
    { path: "/ways-to-buy", priority: 0.8 },
    { path: "/export-markets", priority: 0.7 },
    { path: "/contact", priority: 0.7 },
    { path: "/faqs", priority: 0.6 },
    { path: "/gallery", priority: 0.5 },
    ...projects.filter((p) => p.detail).map((p) => ({ path: `/origins/${p.slug}`, priority: 0.8 })),
  ];
  return pages.map(({ path, priority }) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    changeFrequency: "monthly",
    priority,
  }));
}
