"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { ArrowDown, ArrowRight, Minus, Plus, RotateCcw } from "lucide-react";
import SectionLabel from "@/components/ui/SectionLabel";
import { ADDIS_ABABA, CAMERA, ETHIOPIA_PATH, MAP_VIEWBOX, ZONES, project } from "@/lib/content/ethiopia-map";
import { originPins } from "@/lib/content/projects";
import { originsMap } from "@/lib/content/sections";
import { reveal } from "@/lib/reveal";

const hub = project(ADDIS_ABABA.lon, ADDIS_ABABA.lat);
const pinPoints = originPins.map((pin) => project(pin.coords.lon, pin.coords.lat));
/** The three origins sit within ~1.5° of each other; pop-ups open away from the cluster's centre. */
const clusterX = pinPoints.reduce((sum, p) => sum + p.x, 0) / pinPoints.length;

/** Section background, so the block can alternate with its neighbours on any page. */
const surfaces = { tinted: "bg-ink-10", page: "bg-background" };

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Scroll progress (0 → 1) through the sticky stage: whichever element is currently sticky (the
 * map row on desktop, the map panel on phones) travels down its taller parent as the page
 * scrolls. Reduced motion turns the sticky off and shows the end state.
 */
function useStickyProgress(rootRef: RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const sticky = [...root.querySelectorAll<HTMLElement>("[data-sticky]")].find(
        (el) => getComputedStyle(el).position === "sticky",
      );
      const track = sticky?.parentElement;
      if (reduce.matches || !sticky || !track) return setProgress(1);
      const range = track.offsetHeight - sticky.offsetHeight;
      const travelled = sticky.getBoundingClientRect().top - track.getBoundingClientRect().top;
      setProgress(range > 0 ? clamp(travelled / range) : 1);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, [rootRef]);
  return progress;
}

const phoneQuery = "(max-width: 767px)";
const subscribePhone = (onChange: () => void) => {
  const mq = window.matchMedia(phoneQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
/** Phones (below md), where the map is too narrow for pop-ups to open to the left of a pin. */
function useIsPhone() {
  return useSyncExternalStore(subscribePhone, () => window.matchMedia(phoneQuery).matches, () => false);
}

/** Pixel size of the map stage, for placing the HTML pins and labels over the SVG. */
function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

/**
 * Camera for a scroll position: country → southern highlands over the first half, highlands →
 * sourcing zones over the second (the last 15% of the scroll holds the final view). The country
 * view fits the whole map; the zoomed views fill the stage edge to edge.
 */
function cameraAt(progress: number, width: number, height: number) {
  const t = clamp(progress / 0.85);
  const stage = t < 0.5 ? 0 : 1;
  const u = easeInOut(clamp(stage ? (t - 0.5) / 0.5 : t / 0.5));
  const [from, to] = [CAMERA[stage], CAMERA[stage + 1]];
  const cx = lerp(from.cx, to.cx, u);
  const cy = lerp(from.cy, to.cy, u);
  const w = lerp(from.width, to.width, u);
  const h = lerp(from.height, to.height, u);
  const fit = Math.min(width / w, height / h);
  const fill = Math.max(width / w, height / h);
  const k = lerp(fit, fill, stage ? 1 : u);
  const box = { x: cx - width / (2 * k), y: cy - height / (2 * k), width: width / k, height: height / k };
  return { t, k, box, toPx: (x: number, y: number) => ({ x: (x - box.x) * k, y: (y - box.y) * k }) };
}

type Cam = { cx: number; cy: number; k: number };

/** Camera as a viewBox and a map → stage-pixel projection. */
function view(cam: Cam, width: number, height: number) {
  const box = { x: cam.cx - width / (2 * cam.k), y: cam.cy - height / (2 * cam.k), width: width / cam.k, height: height / cam.k };
  return { box, toPx: (x: number, y: number) => ({ x: (x - box.x) * cam.k, y: (y - box.y) * cam.k }) };
}

/**
 * Phones: the map is a normal touch map instead of a scroll-driven one. It opens on the sourcing
 * zones (the scroll zoom's end view); two fingers pinch-zoom and move it, a double tap zooms in,
 * and the +/− and reset buttons do the same for anyone who can't pinch. As on embedded maps, one
 * finger keeps scrolling the page (a short note says to use two fingers). Zoom runs from the
 * whole country to 4× the opening view, and the centre stays over the map.
 */
function usePhoneMap(stageRef: RefObject<HTMLElement | null>, enabled: boolean, width: number, height: number, base: Cam) {
  const [cam, setCam] = useState<Cam | null>(null);
  const [nudge, setNudge] = useState(false);
  const [used, setUsed] = useState(false);
  const current = enabled && cam ? cam : base;
  const camRef = useRef(current);
  const baseRef = useRef(base);
  const tween = useRef(0);
  useEffect(() => {
    camRef.current = current;
    baseRef.current = base;
  });

  const limit = useCallback(
    (c: Cam): Cam => {
      const kMin = Math.min(width / MAP_VIEWBOX.width, height / MAP_VIEWBOX.height);
      const kMax = baseRef.current.k * 4;
      return {
        k: clamp(c.k, kMin, kMax),
        cx: clamp(c.cx, 0, MAP_VIEWBOX.width),
        cy: clamp(c.cy, 0, MAP_VIEWBOX.height),
      };
    },
    [width, height],
  );

  /** Eases to a camera (or back to the opening view when `to` is null). */
  const animateTo = useCallback((to: Cam | null) => {
    cancelAnimationFrame(tween.current);
    const from = camRef.current;
    const target = to ?? baseRef.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setCam(to);
    const start = performance.now();
    const step = (now: number) => {
      const u = easeInOut(clamp((now - start) / 320));
      setCam({ cx: lerp(from.cx, target.cx, u), cy: lerp(from.cy, target.cy, u), k: lerp(from.k, target.k, u) });
      if (u < 1) tween.current = requestAnimationFrame(step);
      else setCam(to);
    };
    tween.current = requestAnimationFrame(step);
  }, []);

  /** Zooms by `factor`, keeping the stage point `p` (px) fixed. */
  const zoomAt = useCallback(
    (factor: number, p = { x: width / 2, y: height / 2 }) => {
      const c = camRef.current;
      const k = limit({ ...c, k: c.k * factor }).k;
      const mx = c.cx + (p.x - width / 2) / c.k;
      const my = c.cy + (p.y - height / 2) / c.k;
      setUsed(true);
      animateTo(limit({ k, cx: mx - (p.x - width / 2) / k, cy: my - (p.y - height / 2) / k }));
    },
    [animateTo, limit, width, height],
  );

  const reset = useCallback(() => animateTo(null), [animateTo]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!enabled || !stage || !width) return;
    type Pinch = { cam: Cam; d0: number; mx: number; my: number };
    let pinch: Pinch | null = null;
    let single: { x: number; y: number; t: number; moved: boolean } | null = null;
    let lastTap = { x: 0, y: 0, t: 0 };
    let nudgeTimer = 0;
    let frame = 0;
    let pending: Cam | null = null;

    const local = (t: Touch) => {
      const r = stage.getBoundingClientRect();
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    };
    const pair = (e: TouchEvent) => {
      const [a, b] = [local(e.touches[0]), local(e.touches[1])];
      return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    };
    const flush = () => {
      frame = 0;
      if (pending) setCam(pending);
    };

    const start = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        e.preventDefault();
        cancelAnimationFrame(tween.current);
        const p = pair(e);
        pinch = { cam: camRef.current, d0: p.d, mx: p.x, my: p.y };
        single = null;
        setNudge(false);
        setUsed(true);
      } else if (e.touches.length === 1) {
        const p = local(e.touches[0]);
        single = { ...p, t: performance.now(), moved: false };
      }
    };
    const move = (e: TouchEvent) => {
      if (pinch && e.touches.length >= 2) {
        e.preventDefault();
        const p = pair(e);
        const c = pinch.cam;
        const k = c.k * (p.d / pinch.d0);
        // Map point that was under the fingers' midpoint stays under it.
        const mx = c.cx + (pinch.mx - width / 2) / c.k;
        const my = c.cy + (pinch.my - height / 2) / c.k;
        pending = limit({ k, cx: mx - (p.x - width / 2) / k, cy: my - (p.y - height / 2) / k });
        // Re-base when the zoom hits a limit, so moving on from there doesn't jump.
        if (pending.k !== k) pinch = { cam: pending, d0: p.d, mx: p.x, my: p.y };
        if (!frame) frame = requestAnimationFrame(flush);
      } else if (single && e.touches.length === 1) {
        const p = local(e.touches[0]);
        if (!single.moved && Math.hypot(p.x - single.x, p.y - single.y) > 10) {
          single.moved = true;
          setNudge(true);
          clearTimeout(nudgeTimer);
          nudgeTimer = window.setTimeout(() => setNudge(false), 1600);
        }
      }
    };
    const end = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch = null;
      if (!single || e.touches.length) return;
      const now = performance.now();
      const isTap = !single.moved && now - single.t < 250;
      const onControl = (e.target as Element).closest("button");
      if (isTap && !onControl) {
        if (now - lastTap.t < 300 && Math.hypot(single.x - lastTap.x, single.y - lastTap.y) < 30) {
          e.preventDefault();
          zoomAt(2, single);
          lastTap = { x: 0, y: 0, t: 0 };
        } else lastTap = { x: single.x, y: single.y, t: now };
      }
      single = null;
    };

    stage.addEventListener("touchstart", start, { passive: false });
    stage.addEventListener("touchmove", move, { passive: false });
    stage.addEventListener("touchend", end, { passive: false });
    stage.addEventListener("touchcancel", end);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(nudgeTimer);
      stage.removeEventListener("touchstart", start);
      stage.removeEventListener("touchmove", move);
      stage.removeEventListener("touchend", end);
      stage.removeEventListener("touchcancel", end);
    };
  }, [stageRef, enabled, width, height, limit, zoomAt]);

  useEffect(() => () => cancelAnimationFrame(tween.current), []);

  return { cam: current, zoomed: enabled && cam !== null, zoomAt, reset, nudge, used };
}

// Interactive origins map with scroll-driven zoom. The section header scrolls as normal; the map
// row then holds in place (sticky) while scrolling zooms from the whole of Ethiopia to the
// southern highlands and on to the sourcing zones, where the numbered, pulsing pins appear, then
// releases into the next section. On phones it is a pinch-zoom map instead (see usePhoneMap). Zones, pins and the list beside the map stay in sync — hover,
// focus or click any of them to select an origin; its photo pops up by its pin and its details
// show in the card below the list.
export default function OriginsMap({ index, surface = "tinted" }: { index: number; surface?: keyof typeof surfaces }) {
  const [active, setActive] = useState(0);
  const selected = originPins[active];
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progress = useStickyProgress(rootRef);
  const size = useSize(stageRef);
  const isPhone = useIsPhone();
  const dotsId = useId();
  const selectZone = useCallback((slug: string) => {
    setActive((current) =>
      originPins[current].zone === slug ? current : originPins.findIndex((pin) => pin.zone === slug),
    );
  }, []);

  const measured = size.width > 0 && size.height > 0;
  const stageW = size.width || MAP_VIEWBOX.width;
  const stageH = size.height || MAP_VIEWBOX.height;
  const scrolled = cameraAt(progress, stageW, stageH);
  // Phones open on the scroll zoom's end view, then the camera is theirs to move.
  const end = cameraAt(1, stageW, stageH);
  const opening = { k: end.k, cx: end.box.x + end.box.width / 2, cy: end.box.y + end.box.height / 2 };
  const phoneMap = usePhoneMap(stageRef, isPhone && measured, stageW, stageH, opening);
  const { box, toPx } = isPhone ? view(phoneMap.cam, stageW, stageH) : scrolled;
  const t = isPhone ? 1 : scrolled.t;
  const zonesIn = clamp((t - 0.15) / 0.3);
  const labelsIn = clamp((t - 0.25) / 0.2);
  /** Pins show from the start as small pulsing location dots, growing into numbered pins
   *  (on phones, once zoomed in far enough for the numbers not to overlap). */
  const pinsIn = isPhone ? (phoneMap.cam.k >= opening.k * 0.6 ? 1 : 0) : clamp((t - 0.45) / 0.25);
  const pinsNumbered = pinsIn > 0.5;
  /** Addis Ababa: on phones it stays, so zooming out still shows the export hub. */
  const hubIn = isPhone ? 1 : 1 - clamp((t - 0.55) / 0.2);
  const hintIn = isPhone ? 0 : clamp((0.85 - t) / 0.25);
  /** Phones: past the opening zoom the zone dots keep their on-screen size and spacing. */
  const dot = isPhone ? Math.min(1, opening.k / phoneMap.cam.k) : 1;

  const hubPx = toPx(hub.x, hub.y);
  const anchor = toPx(pinPoints[active].x, pinPoints[active].y);
  const popupRight = pinPoints[active].x >= clusterX;
  /** Phones always open to the right (left-opening pop-ups ran off the narrow stage), nudged
   *  back inside it when the pin sits near the right edge (the pop-up is w-32 = 128px). */
  const popupLeft = isPhone ? Math.min(anchor.x + 24, size.width - 128 - 12) : anchor.x;
  const popupUp = anchor.y > size.height * 0.45;

  return (
    <section className={`section-y ${surfaces[surface]}`}>
      <div className="container-site flex flex-col gap-12 lg:gap-16">
        <div className="flex flex-col items-start justify-between gap-gutter md:flex-row">
          <SectionLabel index={index} label={originsMap.label} className="shrink-0" reveal />
          <div className="flex w-full flex-col gap-gutter md:w-[73%] lg:w-[45%]" {...reveal(200)}>
            <h2>{originsMap.heading}</h2>
            <p className="text-big-text indent-lead text-text">{originsMap.copy}</p>
          </div>
        </div>

        <div ref={rootRef} className="lg:motion-safe:h-[260svh]">
          <div
            data-sticky
            className="flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-gutter lg:motion-safe:sticky lg:motion-safe:top-[calc((100svh_-_min(640px,_100svh_-_4rem))_/_2)]"
          >
            <div className="lg:w-[58%] md:max-lg:motion-safe:h-[220svh]">
              <figure
                data-sticky
                className="relative h-[70svh] max-h-[560px] overflow-hidden rounded-3xl bg-background-accent lg:h-[min(640px,calc(100svh-4rem))] lg:max-h-none md:max-lg:motion-safe:sticky md:max-lg:motion-safe:top-[15svh]"
                {...reveal()}
              >
                <div ref={stageRef} className="absolute inset-0 max-md:touch-pan-y">
                  {/* Full-bleed vector map: 1px outlines, dot-textured sourcing zones. */}
                  <svg
                    viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
                    preserveAspectRatio={measured ? "none" : "xMidYMid meet"}
                    className="absolute inset-0 size-full"
                    role="group"
                    aria-label="Map of Ethiopia showing our sourcing zones and three coffee origins"
                  >
                    <defs>
                      <pattern id={dotsId} width={3 * dot} height={3 * dot} patternUnits="userSpaceOnUse">
                        <circle cx={1.5 * dot} cy={1.5 * dot} r={0.45 * dot} className="fill-brand-50" />
                      </pattern>
                    </defs>
                    <path
                      d={ETHIOPIA_PATH}
                      className="fill-support-70/40 stroke-support-30/70"
                      strokeWidth={1}
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                    {ZONES.map((zone) => {
                      const isActive = selected.zone === zone.slug;
                      return (
                        <g
                          key={zone.slug}
                          role="button"
                          tabIndex={zonesIn > 0.6 ? 0 : -1}
                          aria-label={`${zone.name} zone`}
                          aria-pressed={isActive}
                          onMouseEnter={() => selectZone(zone.slug)}
                          onFocus={() => selectZone(zone.slug)}
                          onClick={() => selectZone(zone.slug)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              selectZone(zone.slug);
                            }
                          }}
                          className="cursor-pointer outline-none [&:focus-visible_path]:stroke-ink-10"
                          style={{ opacity: zonesIn, pointerEvents: zonesIn > 0.6 ? "auto" : "none" }}
                        >
                          <path
                            d={zone.path}
                            className={`transition-colors ${isActive ? "fill-brand-50/25" : "fill-brand-50/10"}`}
                          />
                          <path
                            d={zone.path}
                            fill={`url(#${dotsId})`}
                            strokeWidth={1}
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                            className={`transition-[stroke,opacity] ${isActive ? "stroke-brand-50 opacity-100" : "stroke-brand-50/40 opacity-50"}`}
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {measured && (
                    <>
                      {/* Addis Ababa hub, fading out as the view moves south. */}
                      <div
                        className="pointer-events-none absolute flex items-start gap-2"
                        style={{ left: hubPx.x - 5, top: hubPx.y - 5, opacity: hubIn }}
                      >
                        <span className="mt-0.5 size-2.5 shrink-0 rounded-[2px] bg-ink-10" />
                        <span className="leading-tight">
                          <span className="block font-heading text-small font-semibold text-ink-10">{ADDIS_ABABA.name}</span>
                          <span className="block text-[11px] text-accent md:text-small">{ADDIS_ABABA.note}</span>
                        </span>
                      </div>

                      {/* Zone names. */}
                      {ZONES.map((zone) => {
                        const p = toPx(zone.label.x, zone.label.y);
                        return (
                          <span
                            key={zone.slug}
                            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[10px] font-semibold tracking-[0.2em] text-brand-30 uppercase md:text-[11px]"
                            style={{ left: p.x, top: p.y, opacity: labelsIn * (selected.zone === zone.slug ? 1 : 0.6) }}
                          >
                            {zone.name}
                          </span>
                        );
                      })}

                      {/* Pulsing origin pins: location dots in the wide views, numbered once zoomed. */}
                      {originPins.map((pin, i) => {
                        const p = toPx(pinPoints[i].x, pinPoints[i].y);
                        const isActive = i === active;
                        return (
                          <button
                            key={pin.slug}
                            type="button"
                            aria-label={`${String(i + 1).padStart(2, "0")} ${pin.title}, ${pin.region}`}
                            aria-pressed={isActive}
                            onMouseEnter={() => setActive(i)}
                            onFocus={() => setActive(i)}
                            onClick={() => setActive(i)}
                            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ink-10"
                            style={{ left: p.x, top: p.y }}
                          >
                            {/* Pulse ring, staggered per pin. */}
                            <span
                              className="absolute inset-0 rounded-full bg-brand-50 motion-safe:animate-pin-pulse"
                              style={{ animationDelay: `${i * 0.55}s` }}
                            />
                            <span
                              className={`relative flex items-center justify-center rounded-full font-heading font-bold transition-all duration-300 ${
                                !pinsNumbered
                                  ? `size-3 border ${isActive ? "border-brand-50 bg-ink-10" : "border-ink-90 bg-brand-50"}`
                                  : isActive
                                    ? "size-9 border-2 border-brand-50 bg-ink-10 text-small text-primary"
                                    : "size-7 border-2 border-ink-90 bg-brand-50 text-[12px] text-ink-90"
                              }`}
                            >
                              {pinsNumbered && i + 1}
                            </span>
                          </button>
                        );
                      })}

                      {/* Photo pop-up beside the selected pin, opening away from the other pins. */}
                      {pinsIn > 0.95 && (
                        <div
                          key={selected.slug}
                          aria-hidden="true"
                          className="pointer-events-none absolute w-32 overflow-hidden rounded-xl bg-background shadow-2xl motion-safe:animate-fade-in md:w-48"
                          style={{
                            left: popupLeft,
                            top: anchor.y,
                            transform: `translate(${isPhone ? "0px" : popupRight ? "24px" : "calc(-100% - 24px)"}, ${popupUp ? "calc(-100% + 16px)" : "-16px"})`,
                          }}
                        >
                          <Image src={selected.image} alt="" sizes="192px" className="h-16 w-full object-cover md:h-28" />
                          <div className="px-2.5 py-2 md:px-3">
                            <p className="font-heading text-[12px] font-semibold text-primary md:text-small">{selected.title}</p>
                            <p className="text-[10px] text-text md:text-small">{selected.altitude}</p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {isPhone && measured && (
                  <>
                    <div className="absolute top-3 right-3 flex flex-col overflow-hidden rounded-xl bg-ink-10/95 shadow-lg">
                      {[
                        { label: "Zoom in", icon: Plus, onClick: () => phoneMap.zoomAt(1.6) },
                        { label: "Zoom out", icon: Minus, onClick: () => phoneMap.zoomAt(1 / 1.6) },
                        ...(phoneMap.zoomed ? [{ label: "Reset map", icon: RotateCcw, onClick: phoneMap.reset }] : []),
                      ].map(({ label, icon: Icon, onClick }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={onClick}
                          aria-label={label}
                          className="flex size-10 items-center justify-center border-b border-border text-primary last:border-b-0 active:bg-brand-50"
                        >
                          <Icon className="size-4" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                    <p
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-3 bottom-3 rounded-lg bg-ink-90/75 px-3 py-2 text-center text-small text-ink-10 transition-opacity duration-300 ${
                        phoneMap.nudge || !phoneMap.used ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      {phoneMap.nudge ? "Use two fingers to move the map" : "Pinch or double-tap to zoom"}
                    </p>
                  </>
                )}

                <p
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-2 text-small text-accent motion-reduce:hidden md:right-8 md:bottom-8"
                  style={{ opacity: hintIn }}
                >
                  {originsMap.scrollHint}
                  <span className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-primary">
                    <ArrowDown className="size-4" />
                  </span>
                </p>
              </figure>
            </div>

              <div className="flex flex-col gap-gutter lg:w-[42%]">
                <ol className="flex flex-col" {...reveal(200)}>
                  {originPins.map((pin, i) => {
                    const isActive = i === active;
                    return (
                      <li key={pin.slug}>
                        <button
                          type="button"
                          onMouseEnter={() => setActive(i)}
                          onFocus={() => setActive(i)}
                          onClick={() => setActive(i)}
                          aria-pressed={isActive}
                          className={`flex w-full items-center gap-4 border-b border-border py-4 text-left transition-colors ${
                            isActive ? "text-primary" : "text-text hover:text-secondary"
                          }`}
                        >
                          <span
                            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-small font-semibold transition-colors ${
                              isActive ? "bg-background-accent text-ink-10" : "bg-border text-secondary"
                            }`}
                          >
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="flex-1">
                            <span className="block font-heading text-h5">{pin.title}</span>
                            <span className="block text-small text-text">{pin.region}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>

                <article
                  key={selected.slug}
                  aria-live="polite"
                  className="flex flex-col gap-4 rounded-2xl bg-background-accent p-6 text-ink-10 motion-safe:animate-fade-in"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-h4 text-ink-10">{selected.title}</h3>
                    <span className="shrink-0 rounded-pill bg-brand-50 px-3 py-1 text-small font-semibold text-primary">
                      {selected.grade}
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-4 text-small">
                    <div>
                      <dt className="text-accent">Process</dt>
                      <dd>{selected.process}</dd>
                    </div>
                    <div>
                      <dt className="text-accent">Altitude</dt>
                      <dd>{selected.altitude}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-accent">Flavour notes</dt>
                      <dd>{selected.notes}</dd>
                    </div>
                  </dl>
                  <Link
                    href={`/origins/${selected.slug}`}
                    className="inline-flex items-center gap-2 self-start font-heading text-button text-brand-50 hover:text-ink-10"
                  >
                    View origin <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </article>
              </div>
          </div>
        </div>
      </div>
    </section>
  );
}
