import type { Metadata } from "next";
import AboutIntro from "@/components/sections/AboutIntro";
import CoffeeCarousel from "@/components/sections/CoffeeCarousel";
import HomeHero from "@/components/sections/home/HomeHero";
import FaqSection from "@/components/sections/FaqSection";
import OriginsMap from "@/components/sections/OriginsMap";
import OriginsStack from "@/components/sections/OriginsStack";
import TestimonialSpotlight from "@/components/sections/TestimonialSpotlight";
import VideoShowcase from "@/components/sections/VideoShowcase";
import { DEFAULT_DESCRIPTION, organizationJsonLd, pageMetadata } from "@/lib/seo";

const HOME_TITLE = "Ethiopian Coffee by Hanan Tarq | Specialty Coffee Exporter, Ethiopia";
const home = pageMetadata({ title: HOME_TITLE, description: DEFAULT_DESCRIPTION, path: "/" });

// Link previews read like the share card (app/opengraph-image.jpg): a warmer line than the
// search title.
const SHARE_TITLE = "From the Birthplace of Coffee · Ethiopian Coffee by Hanan Tarq";
const SHARE_DESCRIPTION =
  "Sidama, Yirgacheffe and Guji: green coffee for roasters, and coffee roasted here in Ethiopia. Founded by Hanan Tarq.";

export const metadata: Metadata = {
  ...home,
  title: { absolute: HOME_TITLE },
  openGraph: { ...home.openGraph, title: SHARE_TITLE, description: SHARE_DESCRIPTION },
  twitter: { ...home.twitter, title: SHARE_TITLE, description: SHARE_DESCRIPTION },
};

// After the hero: Our Coffees (carousel) and Our Green Coffees (stacking cards), both adapted
// from lightshiprv.com, then the origins map, Our Story, the video band, the founder's message
// and the FAQs. Numbered (3)–(8); the Our Coffees intro carries no number.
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
      <TestimonialSpotlight index={7} />
      <FaqSection index={8} />
    </>
  );
}
