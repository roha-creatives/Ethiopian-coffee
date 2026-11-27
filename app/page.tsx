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

export const metadata: Metadata = {
  ...home,
  title: { absolute: HOME_TITLE },
  openGraph: { ...home.openGraph, title: HOME_TITLE },
  twitter: { ...home.twitter, title: HOME_TITLE },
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
