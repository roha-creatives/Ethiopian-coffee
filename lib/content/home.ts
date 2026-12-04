import type { LucideIcon } from "lucide-react";
import { originsStack } from "./sections";
import { roastedCollection } from "./services";
import type { Cta } from "./site";

// Home hero (ethiopiancoffee.net). Badge and intro copy are shared: see site.ts.
export const homeHero = {
  title: "Ethiopian Coffee by Hanan Tarq",
  /** The coffee ceremony clip with its soundtrack, behind the title (IMG_0692.MOV, stored
   *  sideways: rotated to landscape and the sound lowered ~3 dB when encoded to 1080p). The
   *  files keep their first names: this one was About's How We Work, which now has the farm clip. */
  video: {
    src: "/videos/how-we-work.mp4",
    poster: "/images/brand/how-we-work-poster.jpg",
    label: "Preparing coffee in a traditional Ethiopian coffee ceremony",
  },
  /** Scrolls down to Our Coffees (the carousel's section id). */
  primaryCta: { label: "Roasted Coffee", href: `#${roastedCollection.intro.anchor}` } satisfies Cta,
  /** Scrolls down to (3) Our Green Coffees. */
  secondaryCta: { label: "Green Coffee", href: `#${originsStack.anchor}` } satisfies Cta,
};

// Icon rows (core values, origin profile, export markets).
/** `icon` is optional: rows without one drop the icon tile (About "Where We Ship"). */
export type Feature = { title: string; description: string; icon?: LucideIcon };

export type Stat = { title: string; end: number; suffix: string };

export const stats: Stat[] = [
  { title: "Peak Altitude", end: 2300, suffix: "m" },
  { title: "Specialty Arabica", end: 100, suffix: "%" },
  { title: "Export Destinations", end: 20, suffix: "+" },
];

export type Testimonial = { quote: string; name: string; role: string };

/** Spotlight card: the brand promise from the founder's story (ethiopiancoffee.net/about). */
export const featuredTestimonial: Testimonial = {
  quote:
    "Sourced from the highlands of Ethiopia, our coffee is carefully selected to deliver rich flavor, deep heritage, and an unforgettable experience in every cup.",
  name: "Hanan Tarq",
  role: "Founder and CEO",
};
