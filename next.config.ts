import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Routes renamed to match the menu and page titles; old links keep working.
  async redirects() {
    return [
      { source: "/services", destination: "/coffees", permanent: true },
      { source: "/projects", destination: "/#green-coffees", permanent: true },
      // The Our Origins index was folded into the home page's Our Green Coffees; the origin
      // pages stay. Sidama Bombe is now listed as Sidama.
      { source: "/origins", destination: "/#green-coffees", permanent: true },
      { source: "/origins/sidama-bombe", destination: "/origins/sidama", permanent: true },
      { source: "/projects/:slug", destination: "/origins/:slug", permanent: true },
      { source: "/pricing", destination: "/ways-to-buy", permanent: true },
      { source: "/testimonials", destination: "/export-markets", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
