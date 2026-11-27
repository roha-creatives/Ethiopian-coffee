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

// After the hero: Our Coffees (carousel) and Our Green Coffees (stacking cards), both adapted
// from lightshiprv.com, then the origins map, Our Story and the video band. Numbered (3)–(9);
// the Our Coffees intro carries no number.
export default function HomePage() {
  return (
    <>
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
