import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { BrowserFrame } from "@/components/projects/BrowserFrame";
import { Phone } from "@/components/projects/Phone";
import { SystemMap } from "@/components/projects/SystemMap";
import { Unveil } from "@/components/transitions/Unveil";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { PlayMark } from "@/components/ui/PlayMark";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { personal } from "@/data/personal";
import { findProject, projects } from "@/data/projects";
import { shareable } from "@/lib/share";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = findProject((await params).slug);
  if (!project) return {};
  return shareable({
    path: `/projects/${project.slug}/`,
    title: `${project.name} — ${personal.name}`,
    description: project.description,
    ...(project.share && { image: project.share, alt: `${project.name}, shown in a real screenshot.` }),
  });
}

const external = { target: "_blank", rel: "noreferrer" } as const;

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = findProject((await params).slug);
  if (!project) notFound();
  const { web, android } = project.screenshots;

  return (
    <div style={{ "--accent": project.accent } as React.CSSProperties}>
      <a href="#content" className="fixed left-gutter top-4 z-50 -translate-y-20 rounded-full bg-white px-5 py-2 text-label text-void focus:translate-y-0">Skip to content</a>
      <SmoothScroll />
      <SiteHeader home={false} />
      <main id="content" className="overflow-x-clip px-gutter pb-[12svh]">
        <header className="pt-[max(7rem,20svh)]">
          <h1 className="wide text-monument font-medium text-white">{project.name}</h1>
          <div className="mt-[5svh] flex flex-col gap-x-[6vw] gap-y-8 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-[24em] text-[clamp(1.25rem,1.9vw,2rem)] leading-[1.3] tracking-[-0.015em] text-white">{project.description}</p>
            <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2">
              {project.liveUrl && <MagneticLink href={project.liveUrl} {...external}>Visit Live Website</MagneticLink>}
              {project.playUrl && <a href={project.playUrl} {...external} className="inline-flex items-center gap-2 py-2 text-white underline decoration-ash/60 underline-offset-[6px] transition-colors hover:decoration-white"><PlayMark />Get it on Google Play</a>}
              {project.githubUrl && <a href={project.githubUrl} {...external} className="py-2 text-white underline decoration-ash/60 underline-offset-[6px] transition-colors hover:decoration-white">View Source Code</a>}
            </div>
          </div>
        </header>

        {web.length > 0 && (
          <Unveil className="mt-[9svh]">
            <BrowserFrame shots={web} address={project.liveUrl?.replace("https://", "") ?? ""} sizes="94vw" eager />
          </Unveil>
        )}

        <section aria-labelledby="story" className="mt-[20svh] lg:ml-[33vw]">
          <h2 id="story" className="sr-only">About the project</h2>
          <div className="max-w-[34em] space-y-6 text-lead">{project.story.map((p) => <p key={p}>{p}</p>)}</div>
          <dl className="mt-12 grid max-w-[44em] gap-x-12 gap-y-6 sm:grid-cols-[8rem_1fr]">
            <dt className="text-ash">Category</dt><dd className="text-white max-sm:-mt-5">{project.category}</dd>
            <dt className="text-ash">Platforms</dt><dd className="text-white max-sm:-mt-5">{project.platforms.join(" and ")}</dd>
            <dt className="text-ash">Built with</dt><dd className="text-white max-sm:-mt-5">{project.technologies.join(", ")}</dd>
          </dl>
        </section>

        {android.length > 0 && (
          <section aria-labelledby="android" className="mt-[22svh]">
            <h2 id="android" className="wide text-title font-medium text-white">In your pocket.</h2>
            <ul className="mt-[8svh] grid grid-cols-2 gap-x-[5vw] gap-y-12 sm:grid-cols-3">
              {android.map((s, i) => (
                <li key={s.src} className={["", "sm:mt-[14svh]", "max-sm:col-span-2 max-sm:mx-auto max-sm:w-1/2 sm:mt-[5svh]"][i % 3]}>
                  <Phone shot={s} sizes="(max-width: 40rem) 45vw, 28vw" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.videos.map((v) => (
          <video key={v.src} src={v.src} poster={v.poster} aria-label={v.label} controls preload="none" className="mt-[18svh] w-full rounded-xl" />
        ))}

        {project.system && (
          <section aria-labelledby="system" className="mt-[24svh]">
            <h2 id="system" className="wide text-title font-medium text-white">Under the surface.</h2>
            <SystemMap system={project.system} lit={null} drawn dots className="mb-24 mt-[8svh] h-[34rem] landscape:h-[min(44vw,40rem)]" />
          </section>
        )}

        <section aria-labelledby="work" className="mt-[14svh]">
          <h2 id="work" className="sr-only">What it does</h2>
          <dl>
            {project.highlights.map((h) => (
              <div key={h.name} className="grid gap-x-[4vw] gap-y-2 border-t border-seam py-7 lg:grid-cols-[33vw_1fr] lg:items-baseline">
                <dt className="text-[clamp(1.25rem,1.9vw,2rem)] font-medium leading-tight tracking-[-0.02em] text-white">{h.name}</dt>
                <dd className="max-w-[34em] text-lead max-md:text-body">{h.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="mt-[16svh] flex flex-wrap items-center justify-between gap-6">
          <Link href="/#projects" className="py-2 text-lead text-white underline decoration-ash/60 underline-offset-[7px] transition-colors hover:decoration-white">Back to the portfolio</Link>
          <MagneticLink href="/#contact">Let’s Connect</MagneticLink>
        </footer>
      </main>
    </div>
  );
}
