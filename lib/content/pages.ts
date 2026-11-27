import type { StaticImageData } from "next/image";
import { images } from "@/lib/images";

// Per-page hero title, subtitle, banner photo and meta description.
export type PageInfo = { title: string; intro: string; image: StaticImageData; description: string };

export const pages = {
  about: {
    title: "About Us",
    intro: "The story behind the mark, a specialty-only exporter and roaster founded by Hanan Tarq, from the birthplace of coffee.",
    image: images.hananOffering,
    description: "Meet Hanan Tarq and Ethiopian Coffee: a specialty-only exporter and roaster from Addis Ababa, signing every bag from the birthplace of coffee.",
  },
  coffees: {
    title: "Our Coffees",
    intro: "Green for import and roasting, roasted to order in Addis Ababa, or packed under your own label, specialty only.",
    image: images.packPair,
    description: "Roasted-to-order single origins, the Five in One drip sachet box, Kaldi gift tins and private label, all from Ethiopia’s Grade 1 highland lots.",
  },
  origins: {
    title: "Our Origins",
    intro: "Three origins across Ethiopia’s southern highlands, Sidama Bombe, Yirgacheffe and Guji, each lot documented from farm to port.",
    image: images.cherryBranch,
    description: "Grade 1 specialty lots from Sidama Bombe, Yirgacheffe and Guji, washed and natural, cupped and documented from farm to port.",
  },
  gallery: {
    title: "Gallery",
    intro: "From the first ripe cherry to the sealed export bag, the people and places behind every lot.",
    image: images.dryingStation,
    description: "From the first ripe cherry to the sealed export bag: the farms, washing stations and people behind every Ethiopian Coffee lot.",
  },
  waysToBuy: {
    title: "Ways to Buy",
    intro: "Green lots, roasted collections and private label, quoted per lot and volume.",
    image: images.packLineDark,
    description: "Green coffee for importers and roasters, coffee roasted at origin, or your own private label. Prices quoted per lot and volume.",
  },
  exportMarkets: {
    title: "Export Markets",
    intro: "Shipping with full documentation to the USA, Germany & the EU, Saudi Arabia, the Middle East and China.",
    image: images.warehouse,
    description: "Ethiopian specialty coffee shipped with full export documentation to the USA, Germany and the EU, Saudi Arabia, the Middle East and China.",
  },
  faqs: {
    title: "FAQs",
    intro: "Grades, samples, documentation, shipping and private label, the questions importers ask us first.",
    image: images.parchment,
    description: "Grades, samples, export documentation, shipping and private label: the questions importers of Ethiopian specialty coffee ask us first.",
  },
  contact: {
    title: "Let’s Talk",
    intro: "Whether you are a first-time buyer or an established importer, we are ready to discuss green lots, roasted collections, and private label.",
    image: images.hananWindow,
    description: "Send an export inquiry or request a sample: green lots, roasted collections and private label from Ethiopian Coffee in Addis Ababa.",
  },
  designGuidelines: {
    title: "Design Guidelines",
    intro: "The colours, type and components behind the Ethiopian Coffee site.",
    image: images.dryingBeds,
    description: "",
  },
  notFound: {
    title: "404 Error",
    intro: "The page you are looking for has moved or no longer exists.",
    image: images.cherryBasket,
    description: "",
  },
} satisfies Record<string, PageInfo>;
