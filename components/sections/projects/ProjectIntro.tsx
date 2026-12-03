import Image from "next/image";
import IntroColumn from "@/components/ui/IntroColumn";
import type { ProjectWithDetail } from "@/lib/content/projects";
import { CONTACT_FORM_HREF } from "@/lib/content/site";

// project-detail.json section 2: the origin photo (30px radius) beside a 40% intro column. The
// photo is shown whole at its own proportions, never cropped: landscape photos fill the 50%
// column; portrait ones are capped at 85% of the screen height, so they sit narrower than the
// column (left-aligned) instead of running past the fold.
export default function ProjectIntro({ project }: { project: ProjectWithDetail }) {
  const photo = project.detail.introImage;
  return (
    <section className="section-y">
      <div className="container-site flex flex-col justify-between gap-12 lg:flex-row lg:items-center lg:gap-gutter">
        <div className="lg:w-1/2">
          {/* The frame takes the photo's own aspect ratio, as wide as the column allows without
              passing 85vh tall, so the cover fit never crops anything. */}
          <div
            className="relative overflow-hidden rounded-[30px]"
            style={{ aspectRatio: `${photo.width} / ${photo.height}`, width: `min(100%, ${(85 * photo.width) / photo.height}vh)` }}
          >
            <Image src={photo} alt="" fill sizes="(min-width: 1025px) 50vw, 100vw" placeholder="blur" className="object-cover" />
          </div>
        </div>
        <IntroColumn
          index={2}
          label={project.origin}
          heading={project.title}
          copy={project.detail.intro}
          cta={{ label: "Request a Sample", href: CONTACT_FORM_HREF }}
          className="lg:w-[40%]"
        />
      </div>
    </section>
  );
}
