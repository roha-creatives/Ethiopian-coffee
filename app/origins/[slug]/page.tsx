import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ImageMarquee from "@/components/sections/ImageMarquee";
import PageHero from "@/components/sections/PageHero";
import ProjectIntro from "@/components/sections/projects/ProjectIntro";
import ProjectKeyFeatures from "@/components/sections/projects/ProjectKeyFeatures";
import TestimonialSpotlight from "@/components/sections/TestimonialSpotlight";
import VideoShowcase from "@/components/sections/VideoShowcase";
import { galleryImages } from "@/lib/content/gallery";
import { getProjectWithDetail, projects } from "@/lib/content/projects";
import { pageMetadata } from "@/lib/seo";

// Only projects with detail copy get a page; proxy.ts 404s any other slug.
export async function generateStaticParams() {
  return projects.filter((p) => p.detail).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/origins/[slug]">): Promise<Metadata> {
  const project = getProjectWithDetail((await params).slug);
  if (!project) return {};
  // "Sidama green coffee from Sidamo, southern Ethiopia. Floral highland Arabica with …"
  return pageMetadata({
    title: project.title,
    description: `${project.title} green coffee from ${project.origin}. ${project.detail.tagline}`,
    path: `/origins/${project.slug}`,
    image: { src: project.image, alt: `${project.title} coffee, ${project.origin}` },
  });
}

// project-detail.json. The params read sits inside <Suspense> so client navigations to the
// route aren't blocked on URL data (Cache Components); listed slugs still fully prerender.
export default function ProjectDetailPage({ params }: PageProps<"/origins/[slug]">) {
  return (
    <Suspense>
      <ProjectDetail params={params} />
    </Suspense>
  );
}

async function ProjectDetail({ params }: Pick<PageProps<"/origins/[slug]">, "params">) {
  const project = getProjectWithDetail((await params).slug);
  if (!project) notFound();

  return (
    <>
      <PageHero
        title={project.title}
        intro={project.detail.tagline}
        image={project.detail.heroImage}
        imagePosition={project.detail.heroPosition}
        // Portrait heroes (Guji) keep their people clear of the title, as on About.
        splitImage={project.detail.heroImage.height > project.detail.heroImage.width}
      />
      <ProjectIntro project={project} />
      <VideoShowcase index={4} />
      <ProjectKeyFeatures project={project} />
      <ImageMarquee images={galleryImages} className="py-[72px] lg:pt-gutter lg:pb-28" />
      <TestimonialSpotlight index={7} />
    </>
  );
}
