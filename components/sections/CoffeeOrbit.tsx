"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, X } from "lucide-react";
import Button from "@/components/ui/Button";
import SplitText from "@/components/ui/SplitText";
import { orbitCore, orbitIntro, orbitItems, type OrbitItem } from "@/lib/content/orbit";

/** Desktop is interactive (drag + JS spin); at 900px and below a CSS spin takes over. */
const DESKTOP = "(min-width: 901px)";
/** Radius of each chip's orbit, as % of the orbit box (slightly uneven, as on esmee-drinks.de;
 *  a little tighter than theirs because our chips carry a full sachet, not a swatch). */
const RADII = [43, 45, 42, 44, 43];
/** Orbit radius on phones, relative to desktop. */
const PHONE_SCALE = 0.8;
/** Idle spin, in degrees per second (esmee: 0.05° a frame). */
const IDLE_DEG_PER_S = 3;

const angleOf = (i: number, rotation: number) => ((360 / orbitItems.length) * i + 18 + rotation) * (Math.PI / 180);

/**
 * Rotation of the orbit on desktop: a slow idle spin while on screen; dragging turns it by the
 * pointer's angle around the centre, and letting go keeps it turning with that speed, easing off
 * (×0.94 a frame) back into the idle spin.
 */
function useOrbitRotation(wrapRef: React.RefObject<HTMLDivElement | null>) {
  const [rotation, setRotation] = useState(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const desktop = window.matchMedia(DESKTOP);
    let angle = 0;
    let velocity = 0;
    let lastDelta = 0;
    let lastPointer = 0;
    let held = false;
    let visible = false;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      if (held) return;
      if (Math.abs(velocity) > 0.05) {
        angle += velocity;
        velocity *= 0.94;
      } else {
        angle += IDLE_DEG_PER_S * dt;
        velocity = 0;
      }
      setRotation(angle);
    };
    const start = () => {
      if (!frame && visible && desktop.matches) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const sync = () => (visible && desktop.matches ? start() : stop());

    const pointerAngle = (x: number, y: number) => {
      const r = wrap.getBoundingClientRect();
      return (Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) * 180) / Math.PI;
    };
    const down = (x: number, y: number) => {
      if (!desktop.matches) return;
      held = true;
      setDragging(true);
      lastPointer = pointerAngle(x, y);
      lastDelta = 0;
    };
    const move = (x: number, y: number) => {
      if (!held) return;
      const a = pointerAngle(x, y);
      let delta = a - lastPointer;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      angle += delta;
      lastDelta = delta;
      lastPointer = a;
      setRotation(angle);
    };
    const up = () => {
      if (!held) return;
      held = false;
      setDragging(false);
      velocity = lastDelta * 0.9;
    };

    const onMouseDown = (e: MouseEvent) => e.button === 0 && down(e.clientX, e.clientY);
    const onMouseMove = (e: MouseEvent) => move(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => e.touches[0] && down(e.touches[0].clientX, e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => e.touches[0] && move(e.touches[0].clientX, e.touches[0].clientY);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.02 },
    );

    io.observe(wrap);
    desktop.addEventListener("change", sync);
    wrap.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", up);
    wrap.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", up);
    return () => {
      stop();
      io.disconnect();
      desktop.removeEventListener("change", sync);
      wrap.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", up);
      wrap.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", up);
    };
  }, [wrapRef]);

  return { rotation, dragging };
}

/** Phones: the orbit radius shrinks so the chips stay inside the narrower ring. */
function usePhoneScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const update = () => setScale(mq.matches ? 1 : PHONE_SCALE);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return scale;
}

// Orbiting product: the sachet itself, large, over a glass pill with its name and note (the
// pill's ring dot is the sachet's own colour). Positions are recomputed from the rotation, so the
// chips stay upright on desktop; on phones the whole orbit spins in CSS and each chip spins back
// the other way to stay upright.
function OrbitChip({
  item,
  index,
  rotation,
  scale,
  onOpen,
  onHover,
}: {
  item: OrbitItem;
  index: number;
  rotation: number;
  scale: number;
  onOpen: () => void;
  onHover: (hovered: boolean) => void;
}) {
  const a = angleOf(index, rotation);
  const r = RADII[index % RADII.length] * scale;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      aria-label={`${item.name}: ${item.note}`}
      className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-brand-70 max-[900px]:gap-1 max-[900px]:motion-safe:animate-orbit-chip"
      style={{ left: `${50 + Math.cos(a) * r}%`, top: `${50 + Math.sin(a) * r}%` }}
    >
      <span className="relative block h-[200px] w-[150px] transition-[scale] duration-[400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06] max-[900px]:h-[78px] max-[900px]:w-[58px]">
        <Image
          src={item.image}
          alt=""
          fill
          sizes="(min-width: 901px) 150px, 58px"
          className="object-contain drop-shadow-[0_14px_18px_rgba(11,20,36,0.28)]"
        />
      </span>
      <span className="flex items-center gap-2.5 rounded-pill border border-white/70 bg-[linear-gradient(rgba(255,255,255,0.55),rgba(255,255,255,0.12))] bg-background/70 py-2 pr-4 pl-2.5 whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_6px_18px_-8px_rgba(11,20,36,0.18),0_2px_6px_-2px_rgba(11,20,36,0.08)] backdrop-blur-[18px] backdrop-saturate-[1.4] transition-shadow duration-300 group-hover:shadow-[0_22px_50px_-22px_rgba(11,20,36,0.3),0_6px_18px_-10px_rgba(11,20,36,0.14)] max-[900px]:gap-1.5 max-[900px]:bg-background/95 max-[900px]:py-1 max-[900px]:pr-2 max-[900px]:pl-1.5">
        <span
          className="size-2.5 shrink-0 rounded-full max-[900px]:size-1.5"
          style={{ background: item.color, boxShadow: "0 0 0 2px #fff" }}
        />
        <span className="text-left">
          <span className="block font-heading text-[16px] leading-[1.1] font-bold text-secondary max-[900px]:text-[10.5px]">
            <span className="max-[900px]:hidden">{item.name}</span>
            <span className="min-[901px]:hidden">{item.short}</span>
          </span>
          <span className="mt-0.5 block text-[9.5px] tracking-[0.22em] text-text uppercase max-[900px]:hidden">{item.note}</span>
        </span>
      </span>
    </button>
  );
}

/** `number` is the sachet's place on the orbit; 0 for the box at the centre. */
function OrbitDialog({ item, number, onClose }: { item: OrbitItem | null; number: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (item && !dialog.open) dialog.showModal();
    if (!item && dialog.open) dialog.close();
  }, [item]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="orbit-dialog-title"
      className="m-auto w-[min(540px,calc(100vw-32px))] max-w-none overflow-hidden rounded-[36px] bg-background p-0 text-secondary shadow-[0_40px_80px_-28px_rgba(11,20,36,0.4)] backdrop:bg-ink-90/55 backdrop:backdrop-blur-md open:motion-safe:animate-fade-in max-[720px]:max-h-[86vh]"
    >
      {item && (
        <div className="relative grid md:grid-cols-[0.85fr_1.15fr] max-[720px]:max-h-[86vh] max-[720px]:overflow-y-auto">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 z-10 grid size-[34px] place-items-center rounded-full bg-background/90 text-secondary shadow-[0_4px_14px_rgba(11,20,36,0.2)] transition-transform hover:scale-105"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
          <div className="relative min-h-[210px] bg-[radial-gradient(circle_at_35%_25%,rgba(246,242,234,0.95),rgba(246,242,234,0)_65%),linear-gradient(135deg,#E9F0F3_0%,#B5C4D8_60%,#6F88AD_100%)]">
            <Image src={item.image} alt={item.name} fill sizes="240px" className="object-contain p-6" />
            <span className="absolute top-[18px] left-[18px] grid size-14 place-items-center rounded-full bg-background/90 font-heading text-[16px] shadow-[0_6px_18px_-8px_rgba(11,20,36,0.18)]">
              {number ? `N° ${String(number).padStart(2, "0")}` : "5 in 1"}
            </span>
          </div>
          <div className="flex flex-col gap-3 p-[clamp(20px,3vw,30px)]">
            <span className="text-[10px] font-bold tracking-[0.32em] text-brand-70 uppercase">{item.note}</span>
            <h3 id="orbit-dialog-title" className="text-[clamp(24px,3vw,34px)] leading-[1.05] tracking-[-0.018em]">
              {item.name}
            </h3>
            <p className="text-[15px] leading-[1.45] text-text italic">&ldquo;{item.lede}&rdquo;</p>
            <dl className="grid grid-cols-2 gap-3 border-y border-ink-90/10 py-3.5">
              {item.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="mb-[3px] text-[9px] tracking-[0.24em] text-text uppercase">{fact.label}</dt>
                  <dd className="font-heading text-[15px] text-secondary">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-[13.5px] leading-[1.65] text-secondary">{item.body}</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-pill bg-ink-10 px-[22px] py-3 text-[11px] font-semibold tracking-[0.28em] uppercase transition-colors hover:bg-border"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                {orbitIntro.back}
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

// "Five origins in orbit", adapted from esmee-drinks.de's "Eight ingredients in orbit" block.
// A centred head (eyebrow, two-line headline whose second line is accented, a hint), then a
// square stage up to 1000px: two dashed rings, the Five in One box in a glowing core, and the
// five sachets (large, over glass name pills) spaced evenly around it. On desktop the orbit turns slowly on its
// own, can be dragged round (with momentum), and a hovered chip draws a spoke to the centre. At
// 900px and below the stage shrinks, the orbit spins in CSS (80s a turn) and the chips show short
// names. Any chip, or the core, opens a card with the sachet, its facts and its story. A soft
// aurora drifts behind the section.
export default function CoffeeOrbit() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { rotation, dragging } = useOrbitRotation(wrapRef);
  const scale = usePhoneScale();
  const [hovered, setHovered] = useState<number | null>(null);
  const [open, setOpen] = useState<{ item: OrbitItem; number: number } | null>(null);

  return (
    <section className="relative isolate overflow-hidden bg-linear-to-b from-background to-ink-10 py-[clamp(110px,14vh,170px)] select-none">
      {/* Aurora: blurred brand-tinted blobs drifting slowly behind everything. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[10%] -z-10 bg-[radial-gradient(38%_32%_at_14%_18%,rgba(111,136,173,0.22)_0%,transparent_65%),radial-gradient(30%_28%_at_88%_22%,rgba(233,240,243,0.7)_0%,transparent_60%),radial-gradient(46%_38%_at_78%_82%,rgba(181,196,216,0.4)_0%,transparent_65%),radial-gradient(28%_26%_at_20%_78%,rgba(111,136,173,0.2)_0%,transparent_60%)] opacity-75 blur-[40px] saturate-[1.15] motion-safe:animate-aurora"
      />

      <div className="container-site">
        <div className="mx-auto max-w-[720px] text-center">
          <span className="text-[11px] font-bold tracking-[0.34em] text-brand-70 uppercase" data-anim-slide>
            — {orbitIntro.eyebrow}
          </span>
          <h2 className="mt-4 text-[clamp(44px,6vw,84px)] leading-[0.95] tracking-[-0.035em]">
            <SplitText as="span" text={orbitIntro.heading} />
            <SplitText as="span" text={orbitIntro.accent} className="text-brand-70" delay={0.25} />
          </h2>
          <p
            className="mx-auto mt-[22px] max-w-[52ch] text-[15px] leading-[1.75] text-text max-[900px]:hidden"
            data-anim-slide
            style={{ "--extra-delay": "0.16s" } as CSSProperties}
          >
            {orbitIntro.copy}
          </p>
          <p
            className="mx-auto mt-[22px] max-w-[52ch] text-[15px] leading-[1.75] text-text min-[901px]:hidden"
            data-anim-slide
            style={{ "--extra-delay": "0.16s" } as CSSProperties}
          >
            {orbitIntro.copyTouch}
          </p>
        </div>

        <div
          ref={wrapRef}
          className={`relative mx-auto mt-[clamp(60px,8vh,100px)] aspect-square max-w-[1000px] max-[900px]:mt-[clamp(22px,4vh,38px)] max-[900px]:max-w-[min(86vw,360px)] ${
            dragging ? "cursor-grabbing" : "min-[901px]:cursor-grab"
          }`}
          {...{ "data-reveal": "fadeIn", "data-reveal-delay": 200 }}
        >
          {/* Spokes from the centre to each chip; the hovered chip's draws in. */}
          <svg
            className="pointer-events-none absolute inset-0 size-full max-[900px]:motion-safe:animate-orbit-spin"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="orbit-spoke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6F88AD" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#6F88AD" stopOpacity="0" />
              </linearGradient>
            </defs>
            {orbitItems.map((item, i) => {
              const a = angleOf(i, rotation);
              const r = RADII[i % RADII.length] * scale;
              return (
                <path
                  key={item.slug}
                  d={`M50 50 L${50 + Math.cos(a) * r} ${50 + Math.sin(a) * r}`}
                  stroke="url(#orbit-spoke)"
                  strokeWidth={0.16}
                  fill="none"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={hovered === i ? 0 : 1}
                  className="transition-[stroke-dashoffset,opacity] duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
                  style={{ opacity: hovered === i ? 0.9 : 0 }}
                />
              );
            })}
          </svg>

          <div className="pointer-events-none absolute inset-[8%] rounded-full border border-dashed border-brand-70/20" />
          <div className="pointer-events-none absolute inset-[22%] rounded-full border border-dashed border-ink-70/10" />

          {/* Centre: the Five in One box in a glowing core. */}
          <button
            type="button"
            onClick={() => setOpen({ item: orbitCore, number: 0 })}
            aria-label={`${orbitCore.name}: ${orbitCore.note}`}
            className="group absolute inset-[30%] grid max-[900px]:inset-[34%] place-items-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_25%,rgba(246,242,234,0.95)_0%,rgba(246,242,234,0)_65%),linear-gradient(135deg,#E9F0F3_0%,#B5C4D8_60%,#6F88AD_100%)] shadow-[inset_0_2px_0_rgba(255,255,255,0.4),inset_0_-20px_30px_rgba(11,20,36,0.12),0_60px_100px_-40px_rgba(11,20,36,0.45),0_40px_80px_-28px_rgba(11,20,36,0.4)] outline-none focus-visible:ring-2 focus-visible:ring-brand-70"
          >
            <span className="relative block h-[82%] w-[70%] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105">
              <Image src={orbitCore.image} alt="" fill sizes="(min-width: 901px) 300px, 120px" className="object-contain drop-shadow-[0_18px_24px_rgba(11,20,36,0.3)]" />
            </span>
            <span className="absolute bottom-[9%] left-1/2 flex -translate-x-1/2 flex-col items-center rounded-pill bg-primary/80 px-4 py-1.5 text-[8.5px] tracking-[0.24em] whitespace-nowrap text-ink-10 uppercase backdrop-blur-md max-[900px]:bottom-[6%] max-[900px]:px-2.5 max-[900px]:py-1 max-[900px]:text-[7px]">
              <strong className="font-heading text-[15px] leading-none font-semibold tracking-normal normal-case max-[900px]:text-[11px]">
                <span className="max-[900px]:hidden">{orbitCore.name}</span>
                <span className="min-[901px]:hidden">{orbitCore.short}</span>
              </strong>
              <span className="max-[900px]:hidden">{orbitCore.note}</span>
            </span>
          </button>

          <div className="absolute inset-0 max-[900px]:motion-safe:animate-orbit-spin">
            {orbitItems.map((item, i) => (
              <OrbitChip
                key={item.slug}
                item={item}
                index={i}
                rotation={rotation}
                scale={scale}
                onOpen={() => setOpen({ item, number: i + 1 })}
                onHover={(on) => setHovered((h) => (on ? i : h === i ? null : h))}
              />
            ))}
          </div>

          <span className="pointer-events-none absolute -bottom-[52px] left-1/2 -translate-x-1/2 text-[10px] font-medium tracking-[0.32em] whitespace-nowrap text-text uppercase opacity-55 max-[900px]:hidden">
            {orbitIntro.hint}
          </span>
        </div>

        <div className="mt-28 flex justify-center max-[900px]:mt-12">
          <Button href={orbitIntro.cta.href} size="lg" arrow reveal>
            {orbitIntro.cta.label}
          </Button>
        </div>
      </div>

      <OrbitDialog item={open?.item ?? null} number={open?.number ?? 1} onClose={() => setOpen(null)} />
    </section>
  );
}
