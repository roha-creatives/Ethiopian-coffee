import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// /robots.txt: crawl everything except the internal design guidelines page.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/design-guidelines" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
