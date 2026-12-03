// Site-wide copy shared by the hero banners and footer (from ethiopiancoffee.net).

export type Cta = { label: string; href: string };

/** Contact page, scrolled to the inquiry form (with the contact details just above it). Every
 *  sample / inquiry / get-in-touch button links here; the menu's plain "Contact" link doesn't. */
export const CONTACT_FORM_HREF = "/contact#inquiry-form";

export const brandName = "Ethiopian Coffee";

export const hero = {
  intro:
    "Discover Ethiopia through its coffee-growing regions. We offer green coffee for roasters and coffee roasted here in Ethiopia for those who want to enjoy our expression of each origin.",
};

export const footer = {
  headline: "Ready to Source World-Class Coffee?",
  cta: { label: "Get in Touch", href: CONTACT_FORM_HREF } satisfies Cta,
  followLabel: "Follow Us",
  copyright: "© 2026 Ethiopian Coffee. All rights reserved.",
};

export const headerCta: Cta = { label: "Export Inquiry", href: CONTACT_FORM_HREF };
