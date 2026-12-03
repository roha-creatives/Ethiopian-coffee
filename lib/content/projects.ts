import type { StaticImageData } from "next/image";
import { Coffee, MapPin, Mountain, Sparkles } from "lucide-react";
import type { ZoneSlug } from "@/lib/content/ethiopia-map";
import { images } from "@/lib/images";
import { CONTACT_FORM_HREF } from "./site";
import type { Feature } from "./home";

export type ProjectDetail = {
  /** Hero subtitle: the one-line description (also the side note beside its card). */
  tagline: string;
  heroImage: StaticImageData;
  /** Hero crop; portrait heroes (Guji) also keep the photo sharp beside the title. */
  heroPosition: "center" | "top" | "upper";
  intro: string;
  /** The card photo again, beside the intro. */
  introImage: StaticImageData;
  /** Crop of the intro photo ("upper" keeps Hanan's face and basket in Sidama's). */
  introPosition: "center" | "top" | "upper";
  /** Origin profile rows: origin, growing altitude, coffee type, flavour profile. */
  features: Feature[];
};

export type Project = {
  slug: string;
  title: string;
  /** Region line shown under the title on the cards. */
  summary: string;
  /** One-line description, shown in the side notes beside the Our Green Coffees cards. */
  description: string;
  /** Origin line ("Sidamo, southern Ethiopia"), the label over the origin page intro. */
  origin: string;
  /** Spec lines shown on the card. */
  meta: string[];
  image: StaticImageData;
  detail?: ProjectDetail;
};

type Origin = {
  slug: string;
  title: string;
  /** Region line on the cards and map pins. */
  region: string;
  origin: string;
  /** One-line description (side notes, origin page hero). */
  description: string;
  grade: string;
  process: string;
  altitude: string;
  coffeeType: string;
  notes: string;
  intro: string;
  /** Card photo, also beside the intro on the origin page. */
  image: StaticImageData;
  heroImage: StaticImageData;
  heroPosition: ProjectDetail["heroPosition"];
  introPosition: ProjectDetail["introPosition"];
  /** Approximate growing-area centre and sourcing zone, for the origins map. */
  coords: { lat: number; lon: number };
  zone: ZoneSlug;
};

// The three origins (ethiopiancoffee.net/products), with the client's December 2026 copy.
const origins: Origin[] = [
  {
    slug: "sidama",
    title: "Sidama",
    region: "Bombe, Bensa, Sidama",
    origin: "Sidamo, southern Ethiopia",
    description: "Floral highland Arabica with bright citrus and fruit sweetness",
    grade: "Grade 1",
    process: "Washed & Natural",
    altitude: "1,500–2,200 masl",
    coffeeType: "Ethiopian Arabica",
    notes: "Floral aroma, bright citrus and fruit sweetness",
    intro:
      "In the highlands of southern Ethiopia, smallholder farmers grow the Arabica coffees known as Sidamo. Washed Sidamo often brings delicate citrus notes to the cup, while naturally processed coffees can offer a richer, ripe-berry sweetness.",
    image: images.originSidama,
    heroImage: images.heroSidama,
    heroPosition: "center",
    introPosition: "upper",
    coords: { lat: 6.5, lon: 38.85 }, // Bensa, Sidama
    zone: "sidama",
  },
  {
    slug: "yirgacheffe",
    title: "Yirgacheffe",
    region: "Gedeo Zone, Yirgacheffe",
    origin: "Yirgacheffe, Gedeo Zone, southern Ethiopia",
    description: "A delicate, aromatic Ethiopian coffee known for jasmine and bergamot notes",
    grade: "Grade 1 & 2",
    process: "Washed",
    altitude: "1,750–2,200 masl",
    coffeeType: "Ethiopian Arabica",
    notes: "Jasmine, bergamot and lemon, with ripe berries in naturals",
    intro:
      "In the Gedeo highlands, farmers grow Arabica renowned for its delicate floral character. A washed Yirgacheffe can open with the scent of jasmine and carry a bright note of bergamot through a light, tea-like cup. Naturals often reveal strawberry or blueberry notes.",
    image: images.originYirgacheffe,
    heroImage: images.heroYirgacheffe,
    heroPosition: "center",
    introPosition: "center",
    coords: { lat: 6.16, lon: 38.21 }, // Yirgacheffe, Gedeo
    zone: "gedeo",
  },
  {
    slug: "guji",
    title: "Guji",
    region: "Guji Zone, Oromia",
    origin: "Guji highlands, Oromia, southern Ethiopia",
    description: "Fruit-forward highland Arabica with notes ranging from ripe peach to berries",
    grade: "Grade 1 & 2",
    process: "Natural & Washed",
    altitude: "1,800–2,300 masl",
    coffeeType: "Ethiopian Arabica",
    notes: "Peach and bright citrus, with berry or tropical notes in naturals",
    intro:
      "In the Guji highlands, farmers in Uraga, Hambela and Shakiso grow Arabica with floral aromas and fruit sweetness. A washed Guji can bring peach and citrus to the cup, while a naturally processed Guji can offer deeper notes of berries and tropical fruit.",
    image: images.originGuji,
    heroImage: images.originGuji,
    heroPosition: "center",
    introPosition: "center",
    coords: { lat: 5.65, lon: 38.95 }, // Guji Zone, Oromia
    zone: "guji",
  },
];

export const projects: Project[] = origins.map((o) => ({
  slug: o.slug,
  title: o.title,
  summary: o.region,
  description: o.description,
  origin: o.origin,
  meta: [`Grade : ${o.grade}`, `Process : ${o.process}`, `Altitude : ${o.altitude}`],
  image: o.image,
  detail: {
    tagline: `${o.description}.`,
    heroImage: o.heroImage,
    heroPosition: o.heroPosition,
    intro: o.intro,
    introImage: o.image,
    introPosition: o.introPosition,
    features: [
      { title: "Origin", description: o.origin, icon: MapPin },
      { title: "Growing Altitude", description: `Typically ${o.altitude.replace(" masl", " metres above sea level")}`, icon: Mountain },
      { title: "Coffee Type", description: o.coffeeType, icon: Coffee },
      { title: "Flavour Profile", description: o.notes, icon: Sparkles },
    ],
  },
}));

export type OriginPin = Pick<
  Origin,
  "slug" | "title" | "region" | "grade" | "process" | "altitude" | "notes" | "coords" | "zone" | "image"
>;

/** The three origins as map pins (see components/sections/OriginsMap.tsx). */
export const originPins: OriginPin[] = origins.map(
  ({ slug, title, region, grade, process, altitude, notes, coords, zone, image }) => ({
    slug,
    title,
    region,
    grade,
    process,
    altitude,
    notes,
    coords,
    zone,
    image,
  }),
);

export type ProjectWithDetail = Project & { detail: ProjectDetail };

export function getProjectWithDetail(slug: string): ProjectWithDetail | undefined {
  return projects.find((p): p is ProjectWithDetail => p.slug === slug && p.detail !== undefined);
}

export function projectHref(project: Project): string {
  return project.detail ? `/origins/${project.slug}` : CONTACT_FORM_HREF;
}
