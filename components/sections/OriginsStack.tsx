"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";
import CoverImage from "@/components/ui/CoverImage";
import SplitText from "@/components/ui/SplitText";
import { projectHref, projects } from "@/lib/content/projects";
import { originsStack } from "@/lib/content/sections";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Scroll state for the stack, written straight to CSS custom properties (no re-render per frame):
 * - `--padding-offset` on the section: how far the title's sticky box reaches under the cards,
 *   so it stays pinned until the last card has landed.
 * - `--card-top`: where the cards pin, just under the pinned title.
 * - `--sticky-progress` per card: 0 → 1 while the next card slides over it.
 * - `--progress` per side note: 0 → 1 as it travels from mid-viewport to the top.
 * Desktop only; below lg everything is a plain stack.
 */
function useStackScroll(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const desktop = window.matchMedia("(min-width: 1025px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const heading = root.querySelector<HTMLElement>("[data-heading]");
    const list = root.querySelector<HTMLElement>("[data-list]");
    const cards = [...root.querySelectorAll<HTMLElement>("[data-card]")];
    const notes = [...root.querySelectorAll<HTMLElement>("[data-note]")];
    if (!heading || !list || !cards.length) return;

    let frame = 0;
    let cardTop = 0;
    const measure = () => {
      if (!desktop.matches) return root.style.setProperty("--padding-offset", "0px");
      // The title pins at 10vh and the cards just under it (--card-top), so the title stays
      // readable. Its sticky box is stretched so it lets go exactly when the last card lands,
      // and both scroll away together.
      root.style.setProperty("--padding-offset", "0px");
      const titleTop = window.innerHeight * 0.1;
      cardTop = titleTop + heading.offsetHeight + 56; // room for the covered cards to lift
      root.style.setProperty("--card-top", `${cardTop}px`);
      const cardH = cards[0].offsetHeight;
      const marginBottom = parseFloat(getComputedStyle(heading).marginBottom) || 0;
      const offset = cardTop + cardH - titleTop - heading.offsetHeight - marginBottom;
      root.style.setProperty("--padding-offset", `${Math.max(0, offset)}px`);
    };
    const update = () => {
      frame = 0;
      const animate = desktop.matches && !reduce.matches;
      // A card starts shrinking just before it pins (as on lightshiprv.com, ~50px early).
      const line = cardTop + 50;
      const listTop = list.getBoundingClientRect().top;
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      cards.forEach((card, i) => {
        const h = card.offsetHeight;
        const top = listTop + i * (h + gap);
        card.style.setProperty("--sticky-progress", animate ? String(clamp((line - top) / h)) : "0");
      });
      const vh = window.innerHeight;
      notes.forEach((note) => {
        const end = Number(note.dataset.note) * vh; // where the note's bottom ends the fade
        const { top, height } = note.getBoundingClientRect();
        const range = vh * 0.5 - (end - height);
        note.style.setProperty("--progress", animate ? String(clamp((vh * 0.5 - top) / range)) : "0");
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const refresh = () => {
      measure();
      schedule();
    };

    refresh();
    const ro = new ResizeObserver(refresh);
    ro.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    desktop.addEventListener("change", refresh);
    reduce.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      desktop.removeEventListener("change", refresh);
      reduce.removeEventListener("change", schedule);
    };
  }, [rootRef]);
}

// "(n) Our Green Coffees", adapted from lightshiprv.com's "This is the AE.1" stacking cards.
// Desktop: the large centred title pins near the top of the viewport; the origin cards (the
// middle two of four columns) pin just below it and slide over one another, each shrinking
// to 85% and lifting as the next covers it. Side notes in the outer columns scroll past and
// fade out. Below desktop the title, cards and notes simply stack.
export default function OriginsStack({ index }: { index: number }) {
  const rootRef = useRef<HTMLElement>(null);
  useStackScroll(rootRef);
  const { anchor, label, aside, guji, cardCta, cta } = originsStack;
  const [sidama, yirgacheffe, gujiOrigin] = projects;

  return (
    <section
      ref={rootRef}
      id={anchor}
      aria-labelledby="origins-stack-heading"
      className="my-[72px] flex scroll-mt-8 flex-col [--padding-offset:0px] lg:my-28"
    >
      <div className="relative flex flex-col">
        {/* Large centred title (after the AE.1 wordmark, scaled down), pinned above the stack
            on desktop. */}
        <div
          data-heading
          className="container-site mb-12 flex flex-col items-center gap-4 text-center lg:sticky lg:top-[10vh] lg:pb-[var(--padding-offset)]"
        >
          <div className="text-body text-text">({index})</div>
          <SplitText
            id="origins-stack-heading"
            text={label}
            className="text-[clamp(2.75rem,7vw,7rem)] leading-[1.05] font-bold tracking-[-0.03em]"
          />
        </div>

        <div className="container-site relative z-[2] grid grid-cols-2 gap-x-gutter gap-y-12 lg:mt-[calc(var(--padding-offset)_*_-1)] lg:grid-cols-4 lg:gap-gutter">
          <ul data-list className="col-span-full flex flex-col gap-gutter lg:col-[2/4] lg:gap-16">
            {projects.map((origin, i) => (
              <li
                key={origin.slug}
                data-card
                style={{ "--index": i } as CSSProperties}
                className="relative aspect-[592/644] origin-top lg:h-[calc(100vh_-_var(--card-top,20vh)_-_32px)] lg:max-w-full lg:self-center text-background [--sticky-progress:0] [clip-path:inset(0_round_16px)] lg:sticky lg:top-[var(--card-top,20vh)] lg:motion-safe:[transform:scale(calc(1_-_var(--sticky-progress)_*_0.15))_translate3d(0,calc(var(--sticky-progress)_*_-5%),0)]"
              >
                <CoverImage
                  src={origin.image}
                  sizes="(min-width: 1025px) 50vw, 100vw"
                  className="absolute! inset-0"
                />
                <div className="relative z-[2] flex h-full w-full flex-col items-center justify-center gap-4 bg-ink-90/35 p-6 text-center">
                  <p className="font-body text-subtitle">/{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="max-w-[15ch] text-h2 text-background">{origin.title}</h3>
                  <p className="max-w-[25rem] text-big-text text-ink-10">{origin.summary}</p>
                  <Link
                    href={projectHref(origin)}
                    className="mt-2 inline-flex items-center gap-2 rounded-pill bg-ink-90/40 px-6 py-3.5 font-heading text-button text-background backdrop-blur-[22px] transition-colors hover:bg-brand-50 hover:text-primary"
                  >
                    {cardCta}
                    <span className="sr-only">: {origin.title}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {/* Side notes: top of the left column, middle of the right; they fade as they rise.
              Phones skip the descriptions (the right note keeps just its button). */}
          <div className="col-span-full flex max-md:hidden max-lg:order-first lg:col-[1/2] lg:row-start-1 lg:items-start lg:pt-24">
            <div data-note="0.4" className="flex flex-col gap-gutter [--progress:0] lg:max-w-60 lg:opacity-[calc(1_-_var(--progress))]">
              <p className="font-heading text-h5 text-secondary/50">{sidama.description}.</p>
            </div>
          </div>
          <div className="col-span-full flex lg:col-[4/-1] lg:row-start-1 lg:items-center lg:justify-end lg:pt-24">
            <div data-note="0.5" className="flex flex-col items-start gap-gutter [--progress:0] lg:max-w-60 lg:opacity-[calc(1_-_var(--progress))]">
              <p className="font-body text-subtitle text-secondary max-md:hidden">{aside.eyebrow}</p>
              <p className="font-heading text-h5 text-secondary/50 max-md:hidden">{yirgacheffe.description}.</p>
              <Button href={cta.href} variant="muted" arrow>
                {cta.label}
              </Button>
            </div>
          </div>
          {/* Third note, bottom of the left column: it passes beside Guji, the third card. */}
          <div className="col-span-full flex max-md:hidden lg:col-[1/2] lg:row-start-1 lg:items-end lg:pb-24">
            <div data-note="0.4" className="flex flex-col gap-gutter [--progress:0] lg:max-w-60 lg:opacity-[calc(1_-_var(--progress))]">
              <p className="font-body text-subtitle text-secondary">{guji.eyebrow}</p>
              <p className="font-heading text-h5 text-secondary/50">{gujiOrigin.description}.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
