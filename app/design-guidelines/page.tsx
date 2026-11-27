import type { Metadata } from "next";
import ButtonShowcase from "@/components/sections/guidelines/ButtonShowcase";
import ColorPalette from "@/components/sections/guidelines/ColorPalette";
import TypeSpecimens from "@/components/sections/guidelines/TypeSpecimens";
import PageHero from "@/components/sections/PageHero";
import { pages } from "@/lib/content/pages";
import { pageMetadata } from "@/lib/seo";

// Internal reference page: shareable, but kept out of search results and the sitemap.
export const metadata: Metadata = pageMetadata({
  title: pages.designGuidelines.title,
  description: pages.designGuidelines.intro,
  path: "/design-guidelines",
  noindex: true,
});

// design-guidelines.json
export default function DesignGuidelinesPage() {
  return (
    <>
      <PageHero title={pages.designGuidelines.title} intro={pages.designGuidelines.intro} image={pages.designGuidelines.image} />
      <ColorPalette />
      <TypeSpecimens />
      <ButtonShowcase />
    </>
  );
}
