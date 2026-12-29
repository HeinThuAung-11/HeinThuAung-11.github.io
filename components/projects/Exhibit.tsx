import Link from "next/link";
import type { Project } from "@/data/projects";
import { Unveil } from "@/components/transitions/Unveil";
import { BrowserFrame } from "./BrowserFrame";

const link = "py-2 text-white underline decoration-ash/60 underline-offset-[6px] transition-colors hover:decoration-white";
const external = { target: "_blank", rel: "noreferrer" } as const;

/** A smaller project: one large picture, off to one side, with its words beside it. */
export function Exhibit({ project, flip }: { project: Project; flip: boolean }) {
  return (
    <article aria-labelledby={`${project.slug}-name`} className={`flex flex-col gap-x-[4vw] gap-y-8 lg:items-end ${flip ? "lg:flex-row-reverse" : "lg:flex-row"}`}>
      <Unveil from="left" className="min-w-0 lg:w-[60vw] lg:shrink-0">
        <BrowserFrame shots={project.screenshots.web} address={project.liveUrl?.replace("https://", "") ?? ""} sizes="(min-width: 64rem) 60vw, 94vw" />
      </Unveil>
      <div className="min-w-0 lg:pb-2">
        <h3 id={`${project.slug}-name`} className="wide text-[clamp(1.9rem,3.6vw,4.2rem)] font-medium leading-none tracking-[-0.04em] text-white">{project.name}</h3>
        <span aria-hidden className="mt-5 block h-0.5 w-14" style={{ background: project.accent }} />
        <p className="mt-5 max-w-[26rem] text-pretty text-lead max-md:text-body">{project.description}</p>
        <div className="mt-5 flex flex-wrap gap-x-6 text-[0.9375rem]">
          {project.liveUrl && <a href={project.liveUrl} {...external} className={link}>Visit Live Website</a>}
          {project.githubUrl && <a href={project.githubUrl} {...external} className={link}>View Source Code</a>}
          <Link href={`/projects/${project.slug}`} className={link}>Read more</Link>
        </div>
      </div>
    </article>
  );
}
