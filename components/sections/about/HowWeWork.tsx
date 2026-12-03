import LoopVideo from "@/components/ui/LoopVideo";
import { howWeWork } from "@/lib/content/about";

// About page "How We Work": the coffee ceremony clip alone, playing in place as a full-bleed
// landscape band (no titles, no popup). It starts muted; the corner button turns the sound on.
// Other pages keep the VideoShowcase band.
export default function HowWeWork() {
  return (
    <section aria-label={howWeWork.label} className="relative isolate h-[56.25vw] max-h-[90vh] min-h-[320px] bg-background-accent">
      <LoopVideo
        src={howWeWork.video.src}
        poster={howWeWork.video.poster}
        label={howWeWork.video.label}
        layout="background"
        soundToggle
      />
    </section>
  );
}
