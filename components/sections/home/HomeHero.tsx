import Button from "@/components/ui/Button";
import HeroOverlay from "@/components/ui/HeroOverlay";
import LoopVideo from "@/components/ui/LoopVideo";
import { homeHero } from "@/lib/content/home";
import { hero } from "@/lib/content/site";
import { reveal } from "@/lib/reveal";

// home.json section 1: full-height hero over looping farm footage (the poster stays for
// reduced motion), with a Background Accent 40% tint and readability gradients. Title, intro
// and buttons sit bottom-left (660px on desktop). "Roasted Coffee" scrolls to Our Coffees
// below; "Green Coffee" opens the coffees page. On phones the header hides its Export Inquiry
// button, so the top padding only clears the logo row.
export default function HomeHero() {
  return (
    <section data-home-hero className="relative isolate flex min-h-svh overflow-hidden pt-[180px] pb-12 max-md:pt-[124px] lg:pt-[124px]">
      <LoopVideo src={homeHero.video.src} poster={homeHero.video.poster} layout="background" preload="auto" />
      <HeroOverlay />

      <div className="container-site flex flex-col justify-end">
        <div className="flex w-full flex-col items-start justify-end gap-gutter overflow-hidden lg:w-[660px]">
          <h1 className="w-full text-background" {...reveal()}>{homeHero.title}</h1>
          <p className="mb-paragraph w-full text-big-text indent-lead text-background md:w-[92%]" {...reveal(200)}>
            {hero.intro}
          </p>
          <div className="flex flex-wrap items-center gap-gutter">
            <Button href={homeHero.primaryCta.href} reveal={{ delay: 200 }}>
              {homeHero.primaryCta.label}
            </Button>
            <Button href={homeHero.secondaryCta.href} variant="outline" reveal={{ delay: 400 }}>
              {homeHero.secondaryCta.label}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
