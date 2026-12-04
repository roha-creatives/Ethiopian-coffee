// Site navigation. Labels follow ethiopiancoffee.net; routes keep the template's paths.
import { projects } from "@/lib/content/projects";
import { originsStack } from "@/lib/content/sections";

/** Internal tools (the design guidelines) are only linked while running `next dev`. */
export const IS_DEV = process.env.NODE_ENV === "development";

export type NavLink = { label: string; href: string };
export type NavItem = NavLink & { children?: NavLink[] };

/** No "Contact" item: the Contact Us button (header on desktop, inside the off-canvas menu
 *  below it) already leads there. */
export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Roasted Coffee", href: "/coffees" },
  {
    // No index page of its own: the label opens Our Green Coffees on the home page and the
    // origins sit under it.
    label: "Green Coffees",
    href: `/#${originsStack.anchor}`,
    children: projects.map((p) => ({ label: p.title, href: `/origins/${p.slug}` })),
  },
  // Development only: production builds leave the System menu out (and proxy.ts 404s the page).
  ...(IS_DEV
    ? [
        {
          label: "System",
          href: "/design-guidelines",
          children: [{ label: "Design Guidelines", href: "/design-guidelines" }],
        },
      ]
    : []),
];

/** The footer repeats the top menu's own links (no sub-items, no development-only System). */
export const footerNav: NavLink[] = mainNav
  .filter((item) => item.href !== "/design-guidelines")
  .map(({ label, href }) => ({ label, href }));

export const contact = {
  phone: "+251 981 999 996",
  phoneHref: "tel:+251981999996",
  email: "sales@ethiopiancoffee.net",
};

export type SocialNetwork = "facebook" | "x" | "youtube" | "instagram" | "whatsapp";

export const socials: { network: SocialNetwork; label: string; href: string }[] = [
  { network: "instagram", label: "Instagram @ethiopian_coffee_", href: "https://www.instagram.com/ethiopian_coffee_/" },
  { network: "whatsapp", label: "WhatsApp +251 981 999 994", href: "https://wa.me/251981999994" },
];

export function isActive(pathname: string, item: NavItem): boolean {
  if (item.href === "/") return pathname === "/";
  return [item, ...(item.children ?? [])].some(
    (link) => pathname === link.href || pathname.startsWith(`${link.href}/`),
  );
}
