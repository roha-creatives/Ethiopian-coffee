import type { Metadata } from "next";
import CoffeeCarousel from "@/components/sections/CoffeeCarousel";
import CoffeeOrbit from "@/components/sections/CoffeeOrbit";
import PageHero from "@/components/sections/PageHero";
import TestimonialSpotlight from "@/components/sections/TestimonialSpotlight";
import { pages } from "@/lib/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: pages.coffees.title,
  description: pages.coffees.description,
  path: "/coffees",
});

// Roasted Coffee (our-service.json). The Five in One orbit leads, then Our Coffees with the same
// product carousel as the home page, and the founder's message.
export default function ServicesPage() {
  return (
    <>
      <PageHero title={pages.coffees.title} intro={pages.coffees.intro} image={pages.coffees.image} imagePosition="center" splitImage />
      <CoffeeOrbit />
      <CoffeeCarousel />
      <TestimonialSpotlight index={2} />
    </>
  );
}
