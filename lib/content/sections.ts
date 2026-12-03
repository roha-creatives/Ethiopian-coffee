// Copy for the sections reused across pages (from ethiopiancoffee.net). The "(n)" index
// differs per page and is passed by each page; everything else lives here so one edit
// updates every page.
import { images } from "@/lib/images";
import { CONTACT_FORM_HREF, type Cta } from "./site";

export const aboutIntro = {
  label: "Our Story",
  heading: "Sourced from the highlands of Ethiopia.",
  highlights: ["Hand-Selected & Cupped at Origin", "Farm-to-Port Documentation"],
  cta: { label: "Meet the Brand", href: "/about" } satisfies Cta,
  image: images.ourStory,
  imageAlt: "Ethiopian Coffee single-origin bags laid on drying coffee cherries",
};

export const videoShowcase = {
  label: "How We Work",
  heading: "Farm to Your Port",
  duration: "Source · Select · Certify · Ship",
  copy: "Partnering with highland farmers, cupping every lot, certifying for export, and delivering to your port with full documentation.",
  image: images.warehouse,
};

/** Stacking-cards block (components/sections/OriginsStack.tsx): the pinned title above the
 *  cards, then the side notes either side of the stack. The notes' copy is each origin's
 *  one-line description (projects.ts), in card order: Sidama top left, Yirgacheffe right,
 *  Guji bottom left. */
export const originsStack = {
  /** Section id: the menu's "Green Coffees" opens the coffees page here. */
  anchor: "green-coffees",
  label: "Our Green Coffees",
  /** Eyebrows over the second and third notes (the first, beside Sidama, has none). */
  aside: { eyebrow: "Specialty Only." },
  guji: { eyebrow: "Guji Highlands." },
  cardCta: "Explore the Coffee",
  cta: { label: "Request a Quote", href: CONTACT_FORM_HREF } satisfies Cta,
};

export const projectsIntro = {
  label: "Our Origins",
  heading: "Grade 1 Lots from Ethiopia’s Finest Highlands",
  copy: "Specialty only. Every lot is cupped, certified, and shipped with full farm-to-port documentation.",
  cta: { label: "Request a Quote", href: CONTACT_FORM_HREF } satisfies Cta,
  image: images.picking,
  imageAlt: "Hands picking ripe coffee cherries",
};

/** CTA on every dark feature band (Key Features). */
export const featureBandCta: Cta = { label: "Request a Sample", href: CONTACT_FORM_HREF };

/** Founder band: label and heading over the photo card with her message (no copy or button). */
export const testimonialsIntro = {
  label: "Founder’s Promise",
  heading: "Authentic, Hand-Selected, World-Class",
  /** Spotlight card photo: the coffee ceremony, framed 30% down (CoverImage "upper") so her face,
   *  cup and hands stay in the wide card. */
  image: images.coffeeCeremony,
};

export const faqIntro = {
  label: "Have Questions?",
  heading: "Frequently Asked Questions",
  cta: { label: "Get in Touch", href: CONTACT_FORM_HREF } satisfies Cta,
  image: images.parchment,
  imageAlt: "Sun-dried parchment coffee ready for milling and export",
};

export const pricingIntro = {
  label: "Ways to Buy",
  heading: "Green, Roasted, or Your Own Label",
};

/** Interactive origins map (components/sections/OriginsMap.tsx). */
export const originsMap = {
  label: "Where We Source",
  heading: "Three Origins, One Highland Belt",
  copy: "Every origin ships as Grade 1 first, with Grade 2 on request, washed or natural, green or roasted at origin.",
  scrollHint: "Scroll to explore",
};
