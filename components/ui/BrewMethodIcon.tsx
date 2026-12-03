import type { BrewMethod } from "@/lib/content/services";

export const brewMethodLabels: Record<BrewMethod, string> = {
  v60: "V60",
  "moka-pot": "Moka pot",
  espresso: "Espresso",
  jebena: "Jebena",
  chemex: "Chemex",
};

// 24px line drawings in the lucide style (1.5 stroke, round caps) so they sit beside lucide icons.
const paths: Record<BrewMethod, React.ReactNode> = {
  // Cone dripper with a side handle over a cup.
  v60: (
    <>
      <path d="M4 4h16l-5 8H9L4 4Z" />
      <path d="M19.4 5h1.1a1.75 1.75 0 0 1 0 3.5h-3" />
      <path d="M9.5 12v1.5h5V12" />
      <path d="M7 16.5h10V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-2.5Z" />
    </>
  ),
  // Stovetop pot: upper chamber narrowing to the waist, wider boiler below, side handle.
  "moka-pot": (
    <>
      <path d="M11 2h2" />
      <path d="M7.5 4h9l-2 7h-5l-2-7Z" />
      <path d="M7.5 4 6 5.5" />
      <path d="M9.5 11h5l2.5 10H7l2.5-10Z" />
      <path d="M16.2 5.5H19v4.5l-3.2 1.4" />
    </>
  ),
  // Demitasse on a saucer, with steam.
  espresso: (
    <>
      <path d="M9 3.5c-.8.8.8 1.7 0 2.5M12.5 3.5c-.8.8.8 1.7 0 2.5" />
      <path d="M5 9h11v3.5A5.5 5.5 0 0 1 10.5 18A5.5 5.5 0 0 1 5 12.5V9Z" />
      <path d="M16 10.5h1.25a2.25 2.25 0 0 1 0 4.5H15.5" />
      <path d="M3 21h16" />
    </>
  ),
  // Ethiopian clay pot: round belly, tall neck, spout and handle.
  jebena: (
    <>
      <circle cx="12" cy="16" r="5" />
      <path d="M10.5 11.2V5h3v6.2" />
      <path d="M9.5 4.5h5" />
      <path d="M7.7 13.5 4 10" />
      <path d="M13.5 6.5c3.5 0 5 2 4.4 6.6" />
    </>
  ),
  // Hourglass flask with a collar at the waist.
  chemex: (
    <>
      <path d="M6 3h12l-4.6 8.5L18 21H6l4.6-9.5L6 3Z" />
      <path d="M9.4 9.5h5.2M9.4 13.5h5.2" />
    </>
  ),
};

export default function BrewMethodIcon({ method, className = "size-6" }: { method: BrewMethod; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[method]}
    </svg>
  );
}
