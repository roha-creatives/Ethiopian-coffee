import type { StaticImageData } from "next/image";
import { images } from "@/lib/images";

// Per-page hero title, subtitle, banner photo and meta description.
/** `intro` may be several paragraphs (About). */
export type PageInfo = { title: string; intro: string | string[]; image: StaticImageData; description: string };

export const pages = {
  about: {
    title: "About Us",
    intro: [
      "At Ethiopian Coffee by Hanan Tarq, our work begins at the cupping table. We taste for the qualities that give each coffee its sense of place. It might be the citrus sweetness of a Sidamo, the jasmine aroma of a Yirgacheffe or the ripe peach character of a Guji.",
      "We offer green coffee to roasters who want to develop their own interpretation of an Ethiopian origin. For those who want to taste ours, we roast here in Ethiopia, with the character of each coffee guiding our approach.",
    ],
    image: images.hananOffering,
    description: "Ethiopian Coffee by Hanan Tarq: green coffee for roasters and coffee roasted in Ethiopia, chosen at the cupping table for its sense of place.",
  },
  coffees: {
    title: "Our Coffees",
    intro: "Green for import and roasting, roasted to order in Addis Ababa, or packed under your own label, specialty only.",
    image: images.packPair,
    description: "Whole bean and ground coffee roasted in Ethiopia, the Five in One box and drip sachets, plus green Sidamo, Yirgacheffe and Guji for roasters.",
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
    intro: "Origins, green or roasted coffee, processing methods and wholesale quotations, answered.",
    image: images.parchment,
    description: "Which origins we offer, green or roasted coffee, how Sidamo, Yirgacheffe and Guji differ, washed versus natural, and how to request a wholesale quotation.",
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
