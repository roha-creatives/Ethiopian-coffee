"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import CoverImage from "@/components/ui/CoverImage";
import SplitText from "@/components/ui/SplitText";
import { roastedCollection } from "@/lib/content/services";

type Coffee = (typeof roastedCollection.items)[number];

const iconButton =
  "flex size-[50px] shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-70";

/** Snap stops (one per tile, merged where the last tiles all fit) and the active one. */
function useCarousel(trackRef: React.RefObject<HTMLDivElement | null>) {
  const [stops, setStops] = useState<number[]>([0]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const measure = () => {
      const items = [...track.children] as HTMLElement[];
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const max = track.scrollWidth - track.clientWidth;
      const next: number[] = [];
      for (const item of items) {
        const pos = Math.min(max, Math.max(0, item.offsetLeft - pad));
        if (!next.length || pos - next[next.length - 1] > 2) next.push(pos);
      }
      setStops(next.length ? next : [0]);
      return next;
    };
    let current = measure();
    const sync = () => {
      frame = 0;
      const x = track.scrollLeft;
      let best = 0;
      current.forEach((pos, i) => {
        if (Math.abs(pos - x) < Math.abs(current[best] - x)) best = i;
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    const ro = new ResizeObserver(() => {
      current = measure();
      onScroll();
    });
    ro.observe(track);
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      track.removeEventListener("scroll", onScroll);
    };
  }, [trackRef]);

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const target = stops[Math.min(stops.length - 1, Math.max(0, i))];
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
    },
    [stops, trackRef],
  );

  return { stops, active, goTo };
}

/** Mouse drag to scroll (touch and trackpads scroll natively); a drag doesn't count as a click. */
function useMouseDrag(trackRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let startX = 0;
    let startScroll = 0;
    let dragging = false;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startScroll = track.scrollLeft;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        track.style.scrollSnapType = "none";
        track.style.cursor = "grabbing";
        track.setPointerCapture(e.pointerId);
      }
      if (moved) track.scrollLeft = startScroll - dx;
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      // Let the browser snap to the nearest tile from where the drag ended.
      const x = track.scrollLeft;
      track.style.scrollSnapType = "";
      track.style.cursor = "";
      track.scrollLeft = x;
    };
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    track.addEventListener("pointerdown", down);
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
    track.addEventListener("click", click, true);
    return () => {
      track.removeEventListener("pointerdown", down);
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
      track.removeEventListener("click", click, true);
    };
  }, [trackRef]);
}

// Tile from lightshiprv.com's feature carousel: 8:5 photo (7:10 when the tile is under 400px
// wide) under a 30% shade, eyebrow top-left, title bottom-left, a glass "+" bottom-right. The
// "+" stretches over the whole tile, so the tile itself opens the details.
function CoffeeTile({ coffee, onOpen }: { coffee: Coffee; onOpen: () => void }) {
  return (
    <article className="relative z-0 aspect-[8/5] p-6 text-background @max-[399px]:aspect-[7/10] @max-[399px]:p-4">
      <CoverImage
        src={coffee.image}
        alt=""
        sizes="(min-width: 700px) 50vw, 75vw"
        className="absolute! inset-0 -z-10 rounded-2xl after:absolute after:inset-0 after:bg-ink-90/30"
      />
      <div className="flex h-full justify-between @max-[399px]:flex-col @max-[399px]:items-start @max-[399px]:gap-2 @min-[400px]:items-end @min-[400px]:gap-gutter">
        <div className="flex flex-col justify-between @max-[399px]:gap-6 @min-[400px]:h-full">
          {coffee.subtitle && <p className="font-body text-small font-bold">{coffee.subtitle}</p>}
          <h3 className="mt-auto max-w-[18.75rem] text-h4 text-background">{coffee.title}</h3>
        </div>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`More about ${coffee.title}`}
          className="group/plus shrink-0 rounded-full outline-none before:absolute before:inset-0 before:rounded-2xl before:content-[''] focus-visible:before:ring-2 focus-visible:before:ring-brand-50 @max-[399px]:mt-auto"
        >
          {/* The blur sits on the inner circle: backdrop-filter would otherwise trap the
              tile-wide ::before inside the button. */}
          <span
            className={`${iconButton} bg-ink-90/40 text-background backdrop-blur-[22px] group-hover/plus:bg-brand-50 group-hover/plus:text-primary`}
          >
            <Plus className="size-5" aria-hidden="true" />
          </span>
        </button>
      </div>
    </article>
  );
}

function CoffeeDialog({ coffee, onClose }: { coffee: Coffee | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (coffee && !dialog.open) dialog.showModal();
    if (!coffee && dialog.open) dialog.close();
  }, [coffee]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="coffee-dialog-title"
      className="m-auto w-[calc(100%-32px)] max-w-[560px] overflow-hidden rounded-3xl bg-background p-0 text-text backdrop:bg-ink-90/60 backdrop:backdrop-blur-sm open:motion-safe:animate-fade-in"
    >
      {coffee && (
        <div className="flex flex-col">
          <div className="relative">
            <CoverImage src={coffee.image} sizes="560px" className="h-56 md:h-64" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={`${iconButton} absolute top-4 right-4 size-11! bg-ink-90/40 text-background backdrop-blur-[22px] hover:bg-brand-50 hover:text-primary`}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-col gap-4 p-6 md:p-8">
            {coffee.subtitle && <p className="font-body text-small font-bold text-secondary">{coffee.subtitle}</p>}
            <h3 id="coffee-dialog-title" className="text-h3">
              {coffee.title}
            </h3>
            <p className="text-big-text text-text">{coffee.excerpt}</p>
            {coffee.tags && (
              <ul className="flex flex-wrap gap-2">
                {coffee.tags.map((tag) => (
                  <li key={tag} className="rounded-pill bg-brand-50 px-3 py-1 text-small font-semibold text-primary">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            <Button href={roastedCollection.intro.cta.href} arrow className="mt-2 self-start">
              {roastedCollection.intro.cta.label}
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/** Time on each slide before the carousel moves on by itself. */
const AUTOPLAY_MS = 4500;

/**
 * Advances one slide every AUTOPLAY_MS, looping back to the first after the last. Holds while
 * the pointer is over the carousel, focus is inside it, a tile's details are open, the carousel
 * is off screen or the tab is hidden; any slide change (arrows, dots, swipe) restarts the wait.
 * Off for reduced motion.
 */
function useAutoplay(
  rootRef: React.RefObject<HTMLElement | null>,
  active: number,
  count: number,
  goTo: (i: number) => void,
  blocked: boolean,
) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 });
    io.observe(root);
    const enter = (e: PointerEvent) => e.pointerType === "mouse" && setHovered(true);
    const leave = (e: PointerEvent) => e.pointerType === "mouse" && setHovered(false);
    const focusIn = () => setFocused(true);
    const focusOut = (e: FocusEvent) => !root.contains(e.relatedTarget as Node) && setFocused(false);
    // A touch restarts the wait, so the carousel never moves under a finger.
    const touch = () => setTick((t) => t + 1);
    const onVisibility = () => setTick((t) => t + 1);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", focusIn);
    root.addEventListener("focusout", focusOut);
    root.addEventListener("touchstart", touch, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", focusIn);
      root.removeEventListener("focusout", focusOut);
      root.removeEventListener("touchstart", touch);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [rootRef]);

  useEffect(() => {
    if (count < 2 || blocked || hovered || focused || !visible || document.hidden) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => goTo(active + 1 < count ? active + 1 : 0), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [active, count, goTo, blocked, hovered, focused, visible, tick]);
}

// "Our Coffees", after lightshiprv.com's "Smart Systems. Smooth Journeys." block, with the
// intro split in two: label and headline (letters rising into place) on the left, copy and
// button on the right. Under it a carousel two tiles wide (three-quarter tiles below 700px)
// that starts on the content edge and bleeds off the right of the page. Tiles slide up in
// sequence as the carousel enters view, then it advances on its own (see useAutoplay); arrows
// and dots sit under it. Swipe, drag or use the arrows; each tile opens its details.
export default function CoffeeCarousel() {
  const { intro, items } = roastedCollection;
  const trackRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const { stops, active, goTo } = useCarousel(trackRef);
  useMouseDrag(trackRef);
  const [open, setOpen] = useState<Coffee | null>(null);
  useAutoplay(carouselRef, active, stops.length, goTo, open !== null);

  return (
    <section className="my-[72px] flex flex-col gap-12 overflow-hidden lg:my-28 lg:gap-16">
      <div className="container-site flex flex-col gap-gutter md:flex-row md:items-center md:justify-between lg:gap-12">
        <div className="flex flex-col gap-2 md:w-[45%]">
          <p className="font-body text-subtitle text-accent" data-anim-slide>
            {intro.label}
          </p>
          <SplitText text={intro.heading} />
        </div>
        <div className="flex flex-col items-start gap-gutter md:w-[48%] lg:w-[42%]">
          <p className="text-big-text text-text" data-anim-slide style={{ "--extra-delay": "0.1s" } as CSSProperties}>
            {intro.copy}
          </p>
          <Button href={intro.cta.href} size="lg" reveal={{ delay: 200 }}>
            {intro.cta.label}
          </Button>
        </div>
      </div>

      <div ref={carouselRef} className="flex flex-col gap-6 pb-8" data-anim-parent>
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={intro.label}
          className="scrollbar-none grid cursor-grab snap-x snap-mandatory auto-cols-[calc(75%_-_6px)] grid-flow-col gap-gutter overflow-x-auto overscroll-x-contain px-[max(24px,calc((100%_-_1440px)_/_2))] scroll-px-[max(24px,calc((100%_-_1440px)_/_2))] select-none min-[700px]:auto-cols-[calc(50%_-_12px)]"
        >
          {items.map((coffee, i) => (
            <div
              key={coffee.slug}
              className="@container snap-start"
              data-anim-slide
              style={{ "--index": i } as CSSProperties}
            >
              <CoffeeTile coffee={coffee} onOpen={() => setOpen(coffee)} />
            </div>
          ))}
        </div>

        {stops.length > 1 && (
          <div className="container-site flex items-center gap-10">
            <nav aria-label={`${intro.label} carousel`} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(active - 1)}
                disabled={active === 0}
                aria-label="Previous"
                className={`${iconButton} bg-border text-primary hover:bg-primary hover:text-brand-50 disabled:pointer-events-none disabled:opacity-40`}
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(active + 1)}
                disabled={active === stops.length - 1}
                aria-label="Next"
                className={`${iconButton} bg-border text-primary hover:bg-primary hover:text-brand-50 disabled:pointer-events-none disabled:opacity-40`}
              >
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            </nav>
            <ul className="flex items-center gap-4">
              {stops.map((_, i) => (
                <li key={i} className="flex">
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === active}
                    className={`relative size-2 rounded-full border-4 transition-[border-color,border-width] duration-300 after:absolute after:-inset-2 after:content-[''] ${
                      i === active ? "border-2 border-primary" : "border-accent hover:border-primary"
                    }`}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <CoffeeDialog coffee={open} onClose={() => setOpen(null)} />
    </section>
  );
}
