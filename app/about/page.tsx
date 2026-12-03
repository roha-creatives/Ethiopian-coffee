import type { Metadata } from "next";
import AboutIntro from "@/components/sections/AboutIntro";
import BrandMark from "@/components/sections/about/BrandMark";
import ExportMarkets from "@/components/sections/about/ExportMarkets";
import FounderSection from "@/components/sections/about/FounderSection";
import HowWeWork from "@/components/sections/about/HowWeWork";
import MissionValues from "@/components/sections/about/MissionValues";
import PageHero from "@/components/sections/PageHero";
import { images } from "@/lib/images";
import { pages } from "@/lib/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: pages.about.title,
  description: pages.about.description,
  path: "/about",
});

// about-us.json, with The Founder and The Mark after Our Story and Where We Ship in place of
// Why Choose Us. Backgrounds alternate page / Greyscale 10% down to the How We Work clip,
// which plays in place with no titles (so it carries no number).
export default function AboutPage() {
  return (
    <>
      <PageHero title={pages.about.title} intro={pages.about.intro} image={pages.about.image} imagePosition="upper" splitImage />
      <AboutIntro
        image={images.aboutOurStory}
        imageAlt="Ripe coffee cherries and green beans held in open hands"
        cta={false}
      />
      <FounderSection index={3} />
      <BrandMark index={4} />
      <MissionValues index={5} />
      <HowWeWork />
      <ExportMarkets index={6} />
    </>
  );
}
