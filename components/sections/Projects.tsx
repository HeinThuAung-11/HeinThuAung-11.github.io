"use client";
import { useRef } from "react";
import { Exhibit } from "@/components/projects/Exhibit";
import { Showcase } from "@/components/projects/Showcase";
import { featured, others } from "@/data/projects";
import { useScene } from "@/hooks/useScene";

/** Scene 03. Featured projects get the stage; the rest hang on either side of the page. */
export function Projects() {
  const root = useRef<HTMLElement>(null);
  useScene(root, "projects");
  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="relative z-20">
      <h2 id="projects-title" className="sr-only">Selected work</h2>
      {featured.map((p) => <Showcase key={p.slug} project={p} />)}
      {others.length > 0 && (
        <div className="space-y-[24svh] px-gutter pb-[26svh] pt-[16svh]">
          {others.map((p, i) => <Exhibit key={p.slug} project={p} flip={i % 2 === 1} />)}
        </div>
      )}
    </section>
  );
}
