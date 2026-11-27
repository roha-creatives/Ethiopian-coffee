import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import { contact, socials } from "@/lib/navigation";

// Search and social-sharing metadata in one place. Every page builds its metadata with
// `pageMetadata`, because Next replaces (does not merge) a parent's `openGraph` and `twitter`
// objects: without it, a shared inner page would carry the home page's title and link.

/** Production origin. Set NEXT_PUBLIC_SITE_URL per deployment (e.g. a preview domain). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ethiopiancoffee.net").replace(/\/$/, "");

export const SITE_NAME = "Ethiopian Coffee by Hanan Tarq";

export const DEFAULT_DESCRIPTION =
  "Grade 1 specialty Arabica from Sidama, Yirgacheffe and Guji: green for import, roasted at origin in Addis Ababa, or private label. Founded by Hanan Tarq.";

/** The site-wide share card (app/opengraph-image.jpg, rendered from scripts/share-card.html). */
const DEFAULT_SHARE_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "Ethiopian Coffee by Hanan Tarq: From the birthplace of coffee, ኑ ቡና ጠጡ. Grade 1 Sidama, Yirgacheffe and Guji, beside a photo of Hanan Tarq at a coffee ceremony.",
};

type PageSeo = {
  /** Page title; the root template adds " | Ethiopian Coffee". */
  title: string;
  description: string;
  /** Path from the site root, e.g. "/coffees". Used for the canonical URL and og:url. */
  path: string;
  /** Page-specific share image; otherwise the site-wide app/opengraph-image.jpg is used. */
  image?: { src: StaticImageData; alt: string };
  /** Keep the page out of search results (it can still be shared). */
  noindex?: boolean;
};

export function pageMetadata({ title, description, path, image, noindex }: PageSeo): Metadata {
  // Always set explicitly: a page-level openGraph object drops the image inherited from app/.
  const images = image
    ? [{ url: image.src.src, width: image.src.width, height: image.src.height, alt: image.alt }]
    : [DEFAULT_SHARE_IMAGE];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title: `${title} | Ethiopian Coffee`,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Ethiopian Coffee`,
      description,
      images,
    },
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}

/** schema.org Organization + WebSite, rendered as JSON-LD on the home page. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Ethiopian Coffee",
        alternateName: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/icon.png`,
        description: DEFAULT_DESCRIPTION,
        email: contact.email,
        telephone: contact.phone,
        founder: { "@type": "Person", name: "Hanan Tarq" },
        address: { "@type": "PostalAddress", addressLocality: "Addis Ababa", addressCountry: "ET" },
        sameAs: socials.filter((s) => s.network !== "whatsapp").map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
      },
    ],
  };
}
