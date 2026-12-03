import SectionLabel from "@/components/ui/SectionLabel";
import ScrollDrawArcs from "@/components/ui/ScrollDrawArcs";
import { worldMap } from "@/lib/content/sections";
import { WORLD_HUB, WORLD_LAND, WORLD_MARKETS, WORLD_VIEWBOX } from "@/lib/content/world-map";
import { reveal } from "@/lib/reveal";

const mapLabel = `Map of our export routes from ${WORLD_HUB.label} to ${WORLD_MARKETS.map((m) => m.label).join(", ")}`;

// "(n) Our Focus", after dayebensacoffee.com's export map: a centred label and headline over a
// world map bent like the top of a globe (scripts/build-world-map.mjs), its lower edge running
// into the next section. Dashed arcs from Addis Ababa to each export market draw on as the
// section scrolls into view (ScrollDrawArcs). Phones widen the map past the screen edges,
// centred on Ethiopia, so the routes stay legible.
export default function WorldMap({ index }: { index: number }) {
  return (
    <section aria-labelledby="world-map-heading" className="overflow-hidden bg-ink-10 pt-[72px] lg:pt-28">
      <div className="container-site flex flex-col items-center gap-gutter text-center">
        <SectionLabel index={index} label={worldMap.label} reveal />
        <h2 id="world-map-heading" className="max-w-[14ch] text-balance" {...reveal(200)}>
          {worldMap.heading}
        </h2>
      </div>

      <ScrollDrawArcs className="mx-auto mt-10 w-[190%] max-w-none -translate-x-[26%] md:mt-14 md:w-full md:max-w-[1440px] md:translate-x-0">
        <svg viewBox={WORLD_VIEWBOX} role="img" aria-label={mapLabel} className="block h-auto w-full">
          <defs>
            {WORLD_MARKETS.map((market, i) => (
              <mask key={market.label} id={`world-arc-${i}`} maskUnits="userSpaceOnUse">
                <path
                  d={market.arc}
                  data-arc-mask
                  pathLength={1}
                  fill="none"
                  stroke="white"
                  strokeWidth={8}
                  strokeDasharray="1 1"
                  strokeDashoffset={0}
                />
              </mask>
            ))}
          </defs>

          <path d={WORLD_LAND} className="fill-secondary" />

          {WORLD_MARKETS.map((market, i) => (
            <g key={market.label}>
              <path
                d={market.arc}
                mask={`url(#world-arc-${i})`}
                fill="none"
                strokeWidth={2}
                strokeDasharray="6 6"
                strokeLinecap="round"
                className="stroke-gold"
              />
              <circle
                data-arc-end
                cx={market.at[0]}
                cy={market.at[1]}
                r={4}
                className="fill-gold stroke-secondary transition-opacity duration-300"
                strokeWidth={1.5}
              />
            </g>
          ))}

          {/* Addis Ababa: a soft pulse behind the hub dot. */}
          <circle
            cx={WORLD_HUB.at[0]}
            cy={WORLD_HUB.at[1]}
            r={14}
            className="origin-center fill-gold/40 [transform-box:fill-box] motion-safe:animate-ping"
          />
          <circle cx={WORLD_HUB.at[0]} cy={WORLD_HUB.at[1]} r={7} className="fill-gold stroke-secondary" strokeWidth={2} />
        </svg>
      </ScrollDrawArcs>
    </section>
  );
}
