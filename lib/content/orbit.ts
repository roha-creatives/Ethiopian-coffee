import type { StaticImageData } from "next/image";
import fiveInOneBox from "@/public/images/orbit/five-in-one-box.png";
import guji from "@/public/images/orbit/guji.png";
import houseBlend from "@/public/images/orbit/house-blend.png";
import kafa from "@/public/images/orbit/kafa.png";
import sidama from "@/public/images/orbit/sidama.png";
import yirgacheffe from "@/public/images/orbit/yirgacheffe.png";
import { CONTACT_FORM_HREF, type Cta } from "./site";

// "Five origins in orbit" (components/sections/CoffeeOrbit.tsx, /coffees): the five sachets
// circling the Five in One box. Altitude and harvest come from the sachets' own copy.

export type OrbitItem = {
  slug: string;
  name: string;
  /** Chip label on phones. */
  short: string;
  /** Chip caption (desktop) and the dialog eyebrow. */
  note: string;
  /** Ring colour around the chip's thumbnail: the sachet's own colour. */
  color: string;
  image: StaticImageData;
  lede: string;
  body: string;
  facts: { label: string; value: string }[];
};

export const orbitIntro = {
  eyebrow: "Five in One",
  heading: "Five origins",
  accent: "in orbit.",
  copy: "Drag to rotate the orbit. Click any sachet to meet its region, its harvest and the cup it brews, all in one Five in One box.",
  copyTouch: "Tap any sachet to meet its region, its harvest and the cup it brews, all in one Five in One box.",
  hint: "Drag to rotate · click any sachet",
  back: "Back to orbit",
  cta: { label: "Request a sample", href: CONTACT_FORM_HREF } satisfies Cta,
};

/** The box at the centre: the whole Five in One. */
export const orbitCore: OrbitItem = {
  slug: "five-in-one",
  name: "Five in One Box",
  short: "Five in One",
  note: "5 drip sachets",
  color: "#152441",
  image: fiveInOneBox,
  lede: "Every origin, one box.",
  body: "Sidama, Kafa, Yirgacheffe, Guji and our secret House Blend, one 18g drip sachet of each. Hang it over a cup, pour, and taste your way across the birthplace of coffee, one cup at a time.",
  facts: [
    { label: "Inside", value: "5 drip sachets" },
    { label: "Each", value: "18g" },
    { label: "Origins", value: "4 + House Blend" },
    { label: "Brew", value: "Pour-over, in the cup" },
  ],
};

/** The five sachets on the orbit, in order around it. */
export const orbitItems: OrbitItem[] = [
  {
    slug: "sidama",
    name: "Sidama",
    short: "Sidama",
    note: "Balanced & sweet",
    color: "#8E2430",
    image: sidama,
    lede: "Fertile highlands where coffee has been grown for generations.",
    body: "Sidama lies along Ethiopia’s fertile highlands, where coffee has been grown for generations. The region produces a large share of Ethiopia’s coffee and is known for balanced, sweet and complex cups.",
    facts: [
      { label: "Region", value: "Sidama" },
      { label: "Altitude", value: "1,500 – 2,200 m" },
      { label: "Harvest", value: "October – February" },
      { label: "Sachet", value: "18g drip" },
    ],
  },
  {
    slug: "kafa",
    name: "Kafa",
    short: "Kafa",
    note: "Forest-grown",
    color: "#1F3A2E",
    image: kafa,
    lede: "The forests where wild arabica first grew.",
    body: "Kafa, in Ethiopia’s south-western forests, is where coffee grows wild under the canopy, the land many say gave coffee its name. Shade-grown, slow-ripened cherries make a deep, earthy cup with a wild-fruit edge.",
    facts: [
      { label: "Region", value: "Kafa, south-west" },
      { label: "Grown", value: "Forest, shade-grown" },
      { label: "Cup", value: "Deep & earthy" },
      { label: "Sachet", value: "18g drip" },
    ],
  },
  {
    slug: "yirgacheffe",
    name: "Yirgacheffe",
    short: "Yirga",
    note: "Bright & floral",
    color: "#E9C9B5",
    image: yirgacheffe,
    lede: "One of Ethiopia’s most famous coffee areas.",
    body: "Yirgacheffe’s high elevation and clean water produce coffees that are bright, floral and refreshing. Most are carefully washed and dried at local stations.",
    facts: [
      { label: "Region", value: "Gedeo, Yirgacheffe" },
      { label: "Altitude", value: "1,700 – 2,200 m" },
      { label: "Harvest", value: "October – January" },
      { label: "Known for", value: "Clean, elegant" },
    ],
  },
  {
    slug: "guji",
    name: "Guji",
    short: "Guji",
    note: "Smooth & vibrant",
    color: "#D9783B",
    image: guji,
    lede: "Small family farms in the high mountains of the south.",
    body: "Grown in the high mountains of southern Ethiopia, Guji comes from small family farms surrounded by forests. The cool climate and rich soil help the cherries ripen slowly, creating cups that are sweet, smooth and vibrant.",
    facts: [
      { label: "Altitude", value: "1,500 – 2,300 m" },
      { label: "Harvest", value: "October – January" },
      { label: "Farming", value: "Smallholder" },
      { label: "Picking", value: "Mostly by hand" },
    ],
  },
  {
    slug: "house-blend",
    name: "House Blend",
    short: "House",
    note: "Our secret recipe",
    color: "#B5C4D8",
    image: houseBlend,
    lede: "Rooted in Ethiopia, refined through the art of roasting.",
    body: "The fifth sachet is ours alone: a house recipe drawn from our highland lots and roasted in Addis Ababa. We keep the blend a secret; the cup speaks for it, round, balanced and made to be poured again.",
    facts: [
      { label: "Origin", value: "Ethiopian highlands" },
      { label: "Recipe", value: "Kept secret" },
      { label: "Roasted", value: "Addis Ababa" },
      { label: "Sachet", value: "18g drip" },
    ],
  },
];
