import type { Metadata } from "next";
import CoffeeCarousel from "@/components/sections/CoffeeCarousel";
import OriginsStack from "@/components/sections/OriginsStack";
import PageHero from "@/components/sections/PageHero";
import TestimonialSpotlight from "@/components/sections/TestimonialSpotlight";
import VideoShowcase from "@/components/sections/VideoShowcase";
import { pages } from "@/lib/content/pages";

export const metadata: Metadata = {
  title: pages.coffees.title,
  description: pages.coffees.description,
};

// our-service.json (section numbering as in the kit, including the repeated "(4)"). Our Coffees
// and Our Origins use the same carousel and stacking cards as the home page.
export default function ServicesPage() {
  return (
    <>
      <PageHero title={pages.coffees.title} intro={pages.coffees.intro} image={pages.coffees.image} imagePosition="center" splitImage />
      <CoffeeCarousel index={1} />
      <OriginsStack index={2} />
      <VideoShowcase index={4} />
      <TestimonialSpotlight index={4} />
    </>
  );
}
