import type { Metadata } from "next";
import { Inter, Raleway } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import RevealObserver from "@/components/layout/RevealObserver";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

// Kit typography: Raleway for headings/buttons, Inter for body/sub titles/fields.
const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Site-wide defaults; each page overrides title, description, canonical and its share card via
// pageMetadata (lib/seo.ts). The share image is app/opengraph-image.jpg (and twitter-image.jpg).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s | Ethiopian Coffee",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: "Ethiopian Coffee",
  authors: [{ name: "Hanan Tarq" }],
  creator: "Ethiopian Coffee",
  publisher: "Ethiopian Coffee",
  category: "food & drink",
  keywords: [
    "Ethiopian coffee",
    "specialty coffee exporter",
    "green coffee Ethiopia",
    "Sidama",
    "Yirgacheffe",
    "Guji",
    "Grade 1 Arabica",
    "private label coffee",
    "Hanan Tarq",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: "/",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false },
};

// Runs before first paint so entrance-animated elements start hidden (no flash), unless the
// visitor prefers reduced motion. Without JS the attribute is never set and nothing hides.
const revealBootstrap =
  "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-reveal-ready','')";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${raleway.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealBootstrap }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <RevealObserver />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
