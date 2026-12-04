import LoopVideo from "@/components/ui/LoopVideo";
import { howWeWork } from "@/lib/content/about";

// About page "How We Work": the farm footage alone, playing in place as a full-bleed landscape
// band (no titles, no popup). The clip is silent, so it has no sound button.
export default function HowWeWork() {
  return (
    <section aria-label={howWeWork.label} className="relative isolate h-[56.25vw] max-h-[90vh] min-h-[320px] bg-background-accent">
      <LoopVideo
        src={howWeWork.video.src}
        poster={howWeWork.video.poster}
        label={howWeWork.video.label}
        layout="background"
      />
    </section>
  );
}
