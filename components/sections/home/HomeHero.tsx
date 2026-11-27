import Button from "@/components/ui/Button";
import CoverImage from "@/components/ui/CoverImage";
import HeroOverlay from "@/components/ui/HeroOverlay";
import { homeHero } from "@/lib/content/home";
import { hero } from "@/lib/content/site";
import { reveal } from "@/lib/reveal";

// home.json section 1: full-height photo hero with a Background Accent 40% tint and
// readability gradients. Title, intro and buttons sit bottom-left (660px on desktop).
// Phones keep Hanan's portrait clear: the title and buttons sit at the bottom over a low
// fade and the intro is dropped (the header hides its Export Inquiry button here too, so the
// top padding only clears the logo row).
export default function HomeHero() {
  return (
    <section data-home-hero className="relative isolate flex min-h-svh overflow-hidden pt-[180px] pb-12 max-md:pt-[124px] lg:pt-[124px]">
      <CoverImage src={homeHero.image} sizes="100vw" layout="background" position="upper" preload />
      <HeroOverlay clearOnPhones />

      <div className="container-site flex flex-col justify-end">
        <div className="flex w-full flex-col items-start justify-end gap-gutter overflow-hidden lg:w-[660px]">
          <h1 className="w-full text-background" {...reveal()}>{homeHero.title}</h1>
          <p className="mb-paragraph w-full text-big-text indent-lead text-background max-md:hidden md:w-[92%]" {...reveal(200)}>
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
