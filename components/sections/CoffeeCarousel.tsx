"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import CoverImage from "@/components/ui/CoverImage";
import BrewMethodIcon, { brewMethodLabels } from "@/components/ui/BrewMethodIcon";
import SplitText from "@/components/ui/SplitText";
import { roastedCollection, type Service } from "@/lib/content/services";

type Coffee = Service;

const iconButton =
  "flex size-[50px] shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-70";

/** Drift speed of the auto-scroll, in px per second. */
const DRIFT_PX_PER_S = 50;
/** How long the drift waits after a swipe, drag, wheel or arrow before picking up again. */
const RESUME_MS = 1200;

/**
 * Continuous carousel: the track drifts smoothly to the left on its own (no card-by-card
 * stops), and loops seamlessly. The tiles are rendered twice; once the first set has scrolled
 * fully out, the scroll position jumps back by one set width, which looks identical.
 *
 * The drift stops while the mouse is over the tiles (so a tile can be read and clicked), while
 * someone swipes, drags or wheels the track (and for RESUME_MS after), while an arrow or dot is
 * easing to its tile, while a tile's details are open, while keyboard focus is inside, and while
 * the carousel is off screen or the tab hidden.
 */
function useDriftCarousel(
  trackRef: React.RefObject<HTMLDivElement | null>,
  rootRef: React.RefObject<HTMLElement | null>,
  count: number,
  blocked: boolean,
) {
  const [active, setActive] = useState(0);
  const pos = useRef(0);
  const holdUntil = useRef(0);
  const geometry = useRef({ step: 1, set: 1 });
  const blockedRef = useRef(blocked);
  useEffect(() => {
    blockedRef.current = blocked;
  }, [blocked]);

  useEffect(() => {
    const track = trackRef.current;
    const root = rootRef.current;
    if (!track || !root) return;
    let visible = false;
    let keyboardFocus = false;
    let hovered = false;
    let frame = 0;
    let last = performance.now();

    const measure = () => {
      const items = track.children as HTMLCollectionOf<HTMLElement>;
      if (items.length <= count) return;
      geometry.current = {
        step: items[1].offsetLeft - items[0].offsetLeft || 1,
        set: items[count].offsetLeft - items[0].offsetLeft || 1,
      };
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const { step, set } = geometry.current;
      // Someone (or an arrow's smooth scroll) moved the track: carry on from there.
      if (Math.abs(track.scrollLeft - pos.current) > 1.5) pos.current = track.scrollLeft;
      const running = visible && !hovered && !keyboardFocus && !blockedRef.current && !document.hidden && now > holdUntil.current;
      if (running) {
        pos.current += DRIFT_PX_PER_S * dt;
        if (pos.current >= set) pos.current -= set;
        track.scrollLeft = pos.current;
      }
      const current = Math.round(pos.current / step) % count;
      setActive((a) => (a === current ? a : current));
    };

    const hold = () => (holdUntil.current = Infinity);
    const release = () => (holdUntil.current = performance.now() + RESUME_MS);
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) release();
    };
    const onPointerDown = (e: PointerEvent) => e.pointerType === "mouse" && hold();
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovered = false;
    };
    const onFocus = () => (keyboardFocus = root.querySelector(":focus-visible") !== null);
    const onFocusOut = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node)) keyboardFocus = false;
    };
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.2 });
    const ro = new ResizeObserver(measure);

    measure();
    io.observe(root);
    ro.observe(track);
    track.addEventListener("touchstart", hold, { passive: true });
    track.addEventListener("touchend", release);
    track.addEventListener("touchcancel", release);
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointerenter", onEnter);
    track.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerup", release);
    track.addEventListener("wheel", onWheel, { passive: true });
    root.addEventListener("focusin", onFocus);
    root.addEventListener("focusout", onFocusOut);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      track.removeEventListener("touchstart", hold);
      track.removeEventListener("touchend", release);
      track.removeEventListener("touchcancel", release);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointerenter", onEnter);
      track.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", release);
      track.removeEventListener("wheel", onWheel);
      root.removeEventListener("focusin", onFocus);
      root.removeEventListener("focusout", onFocusOut);
    };
  }, [trackRef, rootRef, count]);

  /** Eases to tile `index` of the first set (negative wraps in from the clones). */
  const scrollToTile = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const { step, set } = geometry.current;
      if (index < 0) {
        // Jump forward one set (looks identical), then ease back.
        pos.current += set;
        track.scrollLeft = pos.current;
        index += count;
      }
      holdUntil.current = performance.now() + RESUME_MS;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({ left: index * step, behavior: smooth ? "smooth" : "auto" });
    },
    [trackRef, count],
  );

  /** One tile on from the nearest tile boundary. */
  const move = useCallback(
    (dir: 1 | -1) => {
      const { step } = geometry.current;
      const here = pos.current / step;
      scrollToTile(dir > 0 ? Math.floor(here + 0.05) + 1 : Math.ceil(here - 0.05) - 1);
    },
    [scrollToTile],
  );

  return { active, move, goTo: scrollToTile };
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
        track.style.cursor = "grabbing";
        track.setPointerCapture(e.pointerId);
      }
      if (moved) track.scrollLeft = startScroll - dx;
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      track.style.cursor = "";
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
        sizes="(min-width: 1025px) 33vw, (min-width: 700px) 50vw, 75vw"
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
            {coffee.brewMethods && (
              <ul className="flex flex-wrap gap-x-5 gap-y-3" aria-label="Brew methods">
                {coffee.brewMethods.map((method) => (
                  <li key={method} className="flex flex-col items-center gap-1.5 text-primary">
                    <span className="flex size-12 items-center justify-center rounded-full bg-brand-50">
                      <BrewMethodIcon method={method} />
                    </span>
                    <span className="text-small font-semibold">{brewMethodLabels[method]}</span>
                  </li>
                ))}
              </ul>
            )}
            {!coffee.comingSoon && (
              <Button href={roastedCollection.intro.cta.href} arrow className="mt-2 self-start">
                {roastedCollection.intro.cta.label}
              </Button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

// "Our Coffees", after lightshiprv.com's "Smart Systems. Smooth Journeys." block, with the
// intro split in two: label and headline (letters rising into place) on the left, copy and
// button on the right. Under it a carousel three tiles wide (two on tablets, three-quarter
// tiles below 700px)
// that starts on the content edge and bleeds off the right of the page. Tiles slide up in
// sequence as the carousel enters view, then it drifts on its own in one smooth, endless loop
// (see useDriftCarousel); arrows and dots sit under it. Swipe, drag or use the arrows; each tile opens its details.
export default function CoffeeCarousel() {
  const { intro, items } = roastedCollection;
  const trackRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Coffee | null>(null);
  const { active, move, goTo } = useDriftCarousel(trackRef, carouselRef, items.length, open !== null);
  useMouseDrag(trackRef);

  return (
    <section id={intro.anchor} className="my-[72px] flex scroll-mt-8 flex-col gap-12 overflow-hidden lg:my-28 lg:gap-16">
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
          className="scrollbar-none grid cursor-grab auto-cols-[calc(75%_-_6px)] grid-flow-col gap-gutter overflow-x-auto overscroll-x-contain px-[max(24px,calc((100%_-_1440px)_/_2))] select-none min-[700px]:auto-cols-[calc(50%_-_12px)] lg:auto-cols-[calc((100%_-_48px)_/_3)]"
        >
          {/* Two copies for the seamless loop; the second is hidden from assistive tech and
              keyboard focus. */}
          {[...items, ...items].map((coffee, i) => {
            const clone = i >= items.length;
            return (
              <div
                key={`${coffee.slug}${clone ? "-loop" : ""}`}
                className="@container"
                data-anim-slide
                style={{ "--index": i } as CSSProperties}
                aria-hidden={clone || undefined}
                inert={clone}
              >
                <CoffeeTile coffee={coffee} onOpen={() => setOpen(coffee)} />
              </div>
            );
          })}
        </div>

        {items.length > 1 && (
          <div className="container-site flex items-center gap-10">
            <nav aria-label={`${intro.label} carousel`} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous"
                className={`${iconButton} bg-border text-primary hover:bg-primary hover:text-brand-50`}
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next"
                className={`${iconButton} bg-border text-primary hover:bg-primary hover:text-brand-50`}
              >
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            </nav>
            <ul className="flex items-center gap-4">
              {items.map((coffee, i) => (
                <li key={coffee.slug} className="flex">
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Go to ${coffee.title}`}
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
