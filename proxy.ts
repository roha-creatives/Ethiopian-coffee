import { NextResponse, type NextRequest } from "next/server";
import { projects } from "@/lib/content/projects";

// With Cache Components the prerendered shell streams with a 200 before a page can call
// notFound(), so unknown detail slugs are rejected here, before rendering starts.
const detailSlugs: Record<string, Set<string>> = {
  origins: new Set(projects.filter((p) => p.detail).map((p) => p.slug)),
};

// An unmatched internal path renders the root not-found page with a 404 status.
const notFound = (request: NextRequest) => NextResponse.rewrite(new URL("/_unknown", request.url), { status: 404 });

export function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  // The design guidelines are a development tool: outside `next dev` the page doesn't exist.
  if (section === "design-guidelines") {
    return process.env.NODE_ENV === "development" ? undefined : notFound(request);
  }
  if (!detailSlugs[section]?.has(slug)) return notFound(request);
}

export const config = {
  matcher: ["/origins/:slug", "/design-guidelines"],
};
