import Button from "@/components/ui/Button";
import HeroOverlay from "@/components/ui/HeroOverlay";
import LoopVideo from "@/components/ui/LoopVideo";
import { homeHero } from "@/lib/content/home";
import { hero } from "@/lib/content/site";
import { reveal } from "@/lib/reveal";

// home.json section 1: full-height hero over the coffee ceremony clip
// (the poster stays for reduced motion), with a Background Accent 40% tint and readability
// gradients. The clip starts muted; its sound button sits bottom-right, and on phones under the
// menu button, clear of the copy. Title, intro and buttons sit bottom-left (660px on desktop).
// "Roasted Coffee" scrolls to Our Coffees below, "Green Coffee" to Our Green Coffees.
export default function HomeHero() {
  return (
    <section className="relative isolate flex min-h-svh overflow-hidden pt-[124px] pb-12">
      <LoopVideo
        src={homeHero.video.src}
        poster={homeHero.video.poster}
        label={homeHero.video.label}
        layout="background"
        preload="auto"
        soundToggle
        soundTogglePosition="right-4 max-md:top-[100px] md:right-6 md:bottom-6"
      />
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
