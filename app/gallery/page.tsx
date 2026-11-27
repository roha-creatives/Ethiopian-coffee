import type { Metadata } from "next";
import GalleryIntro from "@/components/sections/GalleryIntro";
import ImageMarquee from "@/components/sections/ImageMarquee";
import PageHero from "@/components/sections/PageHero";
import ProjectsSection from "@/components/sections/ProjectsSection";
import VideoShowcase from "@/components/sections/VideoShowcase";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import { galleryImages } from "@/lib/content/gallery";
import { pages } from "@/lib/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: pages.gallery.title,
  description: pages.gallery.description,
  path: "/gallery",
});

// gallery.json
export default function GalleryPage() {
  return (
    <>
      <PageHero title={pages.gallery.title} intro={pages.gallery.intro} image={pages.gallery.image} />
      <GalleryIntro />
      <VideoShowcase index={4} />
      <ImageMarquee images={galleryImages} className="py-[72px] lg:py-gutter" />
      <ProjectsSection index={5} />
      <WhyChooseUs index={6} />
    </>
  );
}
