import type { StaticImageData } from "next/image";
import { images } from "@/lib/images";
import { CONTACT_FORM_HREF, type Cta } from "./site";

/** Brew methods shown as icons on a product (see components/ui/BrewMethodIcon.tsx). */
export type BrewMethod = "v60" | "moka-pot" | "espresso" | "jebena" | "chemex";

export type Service = {
  slug: string;
  title: string;
  excerpt: string;
  image: StaticImageData;
  /** Second title under the name ("Beans coffee") and pack/roast chips (Roasted Collection). */
  subtitle?: string;
  tags?: string[];
  /** Brewer icons shown in place of the chips. */
  brewMethods?: BrewMethod[];
  /** Not on sale yet: the details say so and drop the sample button. */
  comingSoon?: boolean;
};

/** "02 · Roasted Collection" (ethiopiancoffee.net/products), listed as Our Coffees on the
 *  home and services pages. No detail pages: every row links to the contact page. */
export const roastedCollection = {
  intro: {
    /** Section id: the home hero's "Roasted Coffee" button scrolls here. */
    anchor: "our-coffees",
    label: "Our coffees",
    heading: "Roasted at Origin",
    copy: "Grown and roasted in Ethiopia, our coffees give you a taste of the places they come from. We approach each roast with a particular cup in mind, guided by what we loved when we first tasted the coffee.",
    cta: { label: "Request a sample", href: CONTACT_FORM_HREF } satisfies Cta,
  },
  items: [
    {
      slug: "whole-bean",
      title: "Whole Bean",
      subtitle: "Beans coffee",
      tags: ["250g", "500g", "1kg", "Medium", "Medium Dark"],
      excerpt:
        "Single-origin arabica roasted to order and sealed in one-way-valve bags at peak freshness. Choose your origin and roast curve.",
      image: images.singleOriginWholeBean,
    },
    {
      slug: "ground-coffee",
      title: "Grounded Coffee",
      subtitle: "For every brewer",
      brewMethods: ["v60", "moka-pot", "espresso", "jebena", "chemex"],
      excerpt:
        "The same lots, ground for your brew method the day they are roasted, with an easy home-brewing guide on every pack.",
      image: images.groundedCoffee,
    },
    {
      slug: "five-in-one",
      title: "Five in One",
      subtitle: "5 drip coffee sachets",
      tags: ["5 × 18g"],
      excerpt: "Experience five Ethiopian coffee origins in one box.",
      image: images.fiveInOne,
    },
    {
      slug: "drip-sachets",
      title: "Drip Sachets",
      subtitle: "Single-serve pour-over",
      excerpt:
        "Enjoy a premium Ethiopian pour-over coffee in just minutes, with zero brewing gear or cleanup required. Designed for coffee lovers on the go, each single-serve sachet delivers a rich, freshly brewed cup with just hot water.",
      image: images.dripSachets,
    },
    {
      slug: "cafe",
      title: "Café",
      subtitle: "Coming soon",
      excerpt: "Coming soon.",
      image: images.privateLabel,
      comingSoon: true,
    },
  ] satisfies Service[],
};
