"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";
import CoverImage from "@/components/ui/CoverImage";
import SectionLabel from "@/components/ui/SectionLabel";
import { projectHref, projects } from "@/lib/content/projects";
import { originsStack } from "@/lib/content/sections";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Scroll state for the stack, written straight to CSS custom properties (no re-render per frame):
 * - `--padding-offset` on the section: how far the wordmark's sticky box reaches under the cards,
 *   so it stays pinned until the last card has landed (lightshiprv.com's formula: card height −
 *   heading margin − (wordmark height − 12vw)).
 * - `--sticky-progress` per card: 0 → 1 while the next card slides over it, from its top passing
 *   10vw + 10vh to its bottom passing the same line.
 * - `--progress` per side note: 0 → 1 as it travels from mid-viewport to the top.
 * Desktop only; below lg everything is a plain stack.
 */
function useStackScroll(rootRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const desktop = window.matchMedia("(min-width: 1025px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wordmark = root.querySelector<HTMLElement>("[data-wordmark]");
    const heading = root.querySelector<HTMLElement>("[data-heading]");
    const list = root.querySelector<HTMLElement>("[data-list]");
    const cards = [...root.querySelectorAll<HTMLElement>("[data-card]")];
    const notes = [...root.querySelectorAll<HTMLElement>("[data-note]")];
    if (!wordmark || !heading || !list || !cards.length) return;

    let frame = 0;
    const measure = () => {
      if (!desktop.matches) return root.style.setProperty("--padding-offset", "0px");
      const cardH = cards[0].offsetHeight;
      const marginBottom = parseFloat(getComputedStyle(heading).marginBottom) || 0;
      const offset = cardH - marginBottom - (wordmark.offsetHeight - window.innerWidth * 0.12);
      root.style.setProperty("--padding-offset", `${Math.max(0, offset)}px`);
    };
    const update = () => {
      frame = 0;
      const animate = desktop.matches && !reduce.matches;
      const line = window.innerWidth * 0.1 + window.innerHeight * 0.1;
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
// Desktop: a full-width wordmark pins near the top of the viewport; the origin cards (the
// middle two of four columns) pin just below it and slide over one another, each shrinking
// to 85% and lifting as the next covers it. Side notes in the outer columns scroll past and
// fade out. Below desktop the wordmark, cards and notes simply stack.
export default function OriginsStack({ index }: { index: number }) {
  const rootRef = useRef<HTMLElement>(null);
  useStackScroll(rootRef);
  const { label, wordmark, heading, aside, cardCta, cta } = originsStack;
  // Font size (in a 1000-wide viewBox) at which the word is about full width in Raleway
  // ExtraBold (~0.62em per letter), so textLength only fine-tunes rather than squashes it.
  const fontSize = Math.round(1000 / (wordmark.length * 0.62));

  return (
    <section
      ref={rootRef}
      aria-labelledby="origins-stack-heading"
      className="my-[72px] flex flex-col [--padding-offset:0px] lg:my-28"
    >
      <h2 id="origins-stack-heading" className="sr-only">
        {label}: {heading}
      </h2>
      <div className="relative flex flex-col">
        {/* Giant wordmark, sized to the container like the AE.1 logo. */}
        <div
          data-heading
          className="container-site my-12 lg:sticky lg:top-[10vh] lg:mt-0 lg:mb-12 lg:pb-[var(--padding-offset)]"
        >
          <svg
            data-wordmark
            viewBox={`0 0 1000 ${fontSize}`}
            className="block w-full overflow-visible font-heading text-secondary"
            aria-hidden="true"
          >
            <text
              x="0"
              y={Math.round(fontSize * 0.76)}
              textLength="1000"
              lengthAdjust="spacingAndGlyphs"
              fontSize={fontSize}
              fontWeight="800"
              fill="currentColor"
            >
              {wordmark}
            </text>
          </svg>
        </div>

        <div className="container-site relative z-[2] grid grid-cols-2 gap-x-gutter gap-y-12 lg:mt-[calc(var(--padding-offset)_*_-1)] lg:grid-cols-4 lg:gap-gutter">
          <ul data-list className="col-span-full flex flex-col gap-gutter lg:col-[2/4] lg:gap-16">
            {projects.map((origin, i) => (
              <li
                key={origin.slug}
                data-card
                style={{ "--index": i } as CSSProperties}
                className="relative aspect-[592/644] origin-top text-background [--sticky-progress:0] [clip-path:inset(0_round_16px)] lg:sticky lg:top-[20vh] lg:motion-safe:[transform:scale(calc(1_-_var(--sticky-progress)_*_0.15))_translate3d(0,calc(var(--sticky-progress)_*_-5%),0)]"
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

          {/* Side notes: top of the left column, middle of the right; they fade as they rise. */}
          <div className="col-span-full flex max-lg:order-first lg:col-[1/2] lg:row-start-1 lg:items-start lg:pt-24">
            <div data-note="0.4" className="flex flex-col gap-gutter [--progress:0] lg:max-w-60 lg:opacity-[calc(1_-_var(--progress))]">
              <SectionLabel index={index} label={label} />
              <p className="font-heading text-h5 text-secondary/50">{heading}</p>
            </div>
          </div>
          <div className="col-span-full flex lg:col-[4/-1] lg:row-start-1 lg:items-center lg:justify-end lg:pt-24">
            <div data-note="0.5" className="flex flex-col items-start gap-gutter [--progress:0] lg:max-w-60 lg:opacity-[calc(1_-_var(--progress))]">
              <p className="font-body text-subtitle text-secondary">{aside.eyebrow}</p>
              <p className="font-heading text-h5 text-secondary/50">{aside.copy}</p>
              <Button href={cta.href} variant="muted" arrow>
                {cta.label}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
