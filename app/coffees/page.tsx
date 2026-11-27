import type { Metadata } from "next";
import CoffeeOrbit from "@/components/sections/CoffeeOrbit";
import OriginsStack from "@/components/sections/OriginsStack";
import PageHero from "@/components/sections/PageHero";
import TestimonialSpotlight from "@/components/sections/TestimonialSpotlight";
import VideoShowcase from "@/components/sections/VideoShowcase";
import { pages } from "@/lib/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: pages.coffees.title,
  description: pages.coffees.description,
  path: "/coffees",
});

// our-service.json (section numbering as in the kit, including the repeated "(4)"). The Five in
// One orbit leads, then Our Green Coffees with the same stacking cards as the home page.
export default function ServicesPage() {
  return (
    <>
      <PageHero title={pages.coffees.title} intro={pages.coffees.intro} image={pages.coffees.image} imagePosition="center" splitImage />
      <CoffeeOrbit />
      <OriginsStack index={2} />
      <VideoShowcase index={4} />
      <TestimonialSpotlight index={4} />
    </>
  );
}
