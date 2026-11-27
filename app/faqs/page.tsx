import type { Metadata } from "next";
import FaqSection from "@/components/sections/FaqSection";
import PageHero from "@/components/sections/PageHero";
import { pages } from "@/lib/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: pages.faqs.title,
  description: pages.faqs.description,
  path: "/faqs",
});

// faqs.json
export default function FaqsPage() {
  return (
    <>
      <PageHero title={pages.faqs.title} intro={pages.faqs.intro} image={pages.faqs.image} />
      <FaqSection index={8} />
    </>
  );
}
