"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { revealAttrs, type RevealSpec } from "@/lib/reveal";

type LoopVideoProps = {
  src: string;
  /** Still frame shown before playback and, with reduced motion, instead of it. */
  poster: string;
  /** Accessible name; omit for decorative background footage (hidden from assistive tech). */
  label?: string;
  /** Sizing and radius of the frame, as for CoverImage. */
  className?: string;
  /** "background" fills the nearest positioned ancestor behind its content (banners). */
  layout?: "frame" | "background";
  /** "auto" for above-the-fold footage that should start straight away. */
  preload?: "auto" | "metadata";
  /** Clips with a soundtrack: starts muted (browsers only autoplay silent video), with a
   *  mute / unmute button bottom-right. Playback also pauses while the clip is off screen, so
   *  the sound never carries on out of view. */
  soundToggle?: boolean;
  /** Where the mute button sits in the frame (bottom-right unless the banner's copy is there). */
  soundTogglePosition?: string;
  reveal?: RevealSpec;
};

// Muted, looping, object-cover clip in a CoverImage-style frame. Plays only when motion is
// allowed; otherwise the poster stays (turning the sound on counts as asking for playback).
export default function LoopVideo({
  src,
  poster,
  label,
  className = "",
  layout = "frame",
  preload = "metadata",
  soundToggle = false,
  soundTogglePosition = "right-4 bottom-4 md:right-6 md:bottom-6",
  reveal,
}: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [soundOn, setSoundOn] = useState(false);
  const soundOnRef = useRef(false);
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    const video = ref.current;
    const frame = frameRef.current;
    if (!video || !frame) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Silent clips play wherever they are; clips with sound only while on screen.
    let visible = !soundToggle;
    const sync = () => {
      if (visible && (soundOnRef.current || !reduce.matches)) void video.play().catch(() => {});
      else video.pause();
    };
    syncRef.current = sync;
    const io = soundToggle
      ? new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
            sync();
          },
          { threshold: 0.25 },
        )
      : null;
    io?.observe(frame);
    sync();
    reduce.addEventListener("change", sync);
    return () => {
      io?.disconnect();
      reduce.removeEventListener("change", sync);
    };
  }, [soundToggle]);

  const toggleSound = useCallback(() => {
    const video = ref.current;
    if (!video) return;
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    video.muted = !next;
    setSoundOn(next);
    syncRef.current();
  }, []);

  const soundButton = soundToggle && (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={soundOn ? "Mute video" : "Unmute video"}
      aria-pressed={soundOn}
      className={`absolute flex size-[50px] items-center justify-center rounded-full bg-ink-90/40 text-background backdrop-blur-[22px] transition-colors outline-none hover:bg-brand-50 hover:text-primary focus-visible:ring-2 focus-visible:ring-brand-50 ${soundTogglePosition}`}
    >
      {soundOn ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
    </button>
  );

  return (
    <>
      <div
        ref={frameRef}
        className={`${layout === "background" ? "absolute inset-0 -z-20" : "relative"} overflow-hidden ${className}`}
        {...revealAttrs(reveal)}
      >
        <video
          ref={ref}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload={preload}
          aria-label={label}
          aria-hidden={label ? undefined : true}
          className="absolute inset-0 size-full object-cover"
        />
        {layout === "frame" && soundButton}
      </div>
      {/* Background footage sits behind the banner's overlay and copy (-z-20), so its button
          is a sibling placed against the same positioned ancestor, where it can be pressed. */}
      {layout === "background" && soundButton}
    </>
  );
}
