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

export const metadata: Metadata = {
  title: { absolute: "Ethiopian Coffee by Hanan Tarq | Specialty Coffee Exporter, Ethiopia" },
};

// Sections numbered (2)–(9) after the hero: the origins map, then Our Origins (stacking cards)
// and Our Coffees (carousel), both adapted from lightshiprv.com, then the video band.
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <AboutIntro />
      <OriginsMap index={3} surface="page" />
      <OriginsStack index={4} />
      <CoffeeCarousel index={5} />
      <VideoShowcase index={6} />
      <WhyChooseUs index={7} />
      <TestimonialSpotlight index={8} />
      <FaqSection index={9} />
    </>
  );
}
