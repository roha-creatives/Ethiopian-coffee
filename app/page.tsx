import type { Metadata } from "next";
import AboutIntro from "@/components/sections/AboutIntro";
import CoffeeCarousel from "@/components/sections/CoffeeCarousel";
import HomeHero from "@/components/sections/home/HomeHero";
import FaqSection from "@/components/sections/FaqSection";
import OriginsMap from "@/components/sections/OriginsMap";
import OriginsStack from "@/components/sections/OriginsStack";
import TestimonialSpotlight from "@/components/sections/TestimonialSpotlight";
import VideoShowcase from "@/components/sections/VideoShowcase";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import { DEFAULT_DESCRIPTION, organizationJsonLd, pageMetadata } from "@/lib/seo";

const HOME_TITLE = "Ethiopian Coffee by Hanan Tarq | Specialty Coffee Exporter, Ethiopia";
const home = pageMetadata({ title: HOME_TITLE, description: DEFAULT_DESCRIPTION, path: "/" });

// Link previews read like the share card (app/opengraph-image.jpg): a warmer line than the
// search title, signed off with "ኑ ቡና ጠጡ" ("come, have coffee").
const SHARE_TITLE = "From the Birthplace of Coffee · Ethiopian Coffee by Hanan Tarq";
const SHARE_DESCRIPTION =
  "Grade 1 Sidama, Yirgacheffe and Guji, green for import, roasted at origin in Addis Ababa, or under your own label. Founded by Hanan Tarq. ኑ ቡና ጠጡ.";

export const metadata: Metadata = {
  ...home,
  title: { absolute: HOME_TITLE },
  openGraph: { ...home.openGraph, title: SHARE_TITLE, description: SHARE_DESCRIPTION },
  twitter: { ...home.twitter, title: SHARE_TITLE, description: SHARE_DESCRIPTION },
};

// After the hero: Our Coffees (carousel) and Our Green Coffees (stacking cards), both adapted
// from lightshiprv.com, then the origins map, Our Story and the video band. Numbered (3)–(9);
// the Our Coffees intro carries no number.
export default function HomePage() {
  return (
    <>
      {/* Organization + WebSite structured data for search results (lib/seo.ts). */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()).replace(/</g, "\\u003c") }}
      />
      <HomeHero />
      <CoffeeCarousel />
      <OriginsStack index={3} />
      <OriginsMap index={4} surface="page" />
      <AboutIntro index={5} cta={false} />
      <VideoShowcase index={6} />
      <WhyChooseUs index={7} />
      <TestimonialSpotlight index={8} />
      <FaqSection index={9} />
    </>
  );
}
