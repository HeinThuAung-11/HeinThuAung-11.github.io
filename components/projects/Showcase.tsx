"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { PlayMark } from "@/components/ui/PlayMark";
import { useLive } from "@/hooks/useLive";
import { gsap } from "@/lib/gsap";
import { setFrame, setLit, setView, useCurrentScene, type View } from "@/lib/matter";
import { BrowserFrame } from "./BrowserFrame";
import { Phone } from "./Phone";
import { SystemMap } from "./SystemMap";

const views: { id: View; name: string }[] = [
  { id: "web", name: "Web Experience" },
  { id: "android", name: "Android Experience" },
  { id: "system", name: "Engineering Overview" },
];
const FORMING = 1550;

/**
 * The flagship. Particles build each view first, grain by grain in the colours
 * of the real screenshot; then the screenshot itself comes up over them.
 */
export function Showcase({ project }: { project: Project }) {
  const live = useLive();
  const scene = useCurrentScene();
  const [view, choose] = useState<View>("web");
  const [solid, setSolid] = useState(false);
  const [lit, light] = useState<number | null>(null);
  const [held, hold] = useState<number | null>(null);
  const webBox = useRef<HTMLDivElement>(null);
  const phoneBox = useRef<HTMLDivElement>(null);
  const mapBox = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const here = scene === "projects";
  const ready = !live || (here && solid);
  const chosen = lit ?? held;
  const nodes = chosen === null ? null : new Set(project.highlights[chosen].nodes);

  const show = (next: View) => {
    if (next === view) return;
    setSolid(false);
    setView(next);
    choose(next);
    hold(null);
    light(null);
  };

  // The particles follow the picture's box for as long as this section has them.
  const target = view === "web" ? webBox : view === "android" ? phoneBox : mapBox;
  useEffect(() => {
    if (!live || !here) return;
    const follow = () => { if (target.current) setFrame(target.current); };
    follow();
    gsap.ticker.add(follow);
    const id = setTimeout(() => setSolid(true), FORMING);
    return () => {
      gsap.ticker.remove(follow);
      clearTimeout(id);
      setSolid(false);
    };
  }, [live, here, view, target]);

  useEffect(() => {
    if (here && view === "system") setLit(chosen === null ? null : new Set(project.highlights[chosen].nodes));
  }, [here, view, chosen, project]);

  const lean = (e: React.PointerEvent) => {
    if (!tilt.current || e.pointerType !== "mouse" || !live) return;
    const r = tilt.current.getBoundingClientRect();
    gsap.to(tilt.current, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 9, rotateX: (0.5 - (e.clientY - r.top) / r.height) * 6, duration: 0.9, ease: "power3.out" });
  };
  const layer = (id: View) => `absolute inset-0 transition-[opacity,visibility] ${view === id && ready ? "opacity-100 duration-700" : "invisible opacity-0 duration-200"}`;

  return (
    <article aria-labelledby={`${project.slug}-name`} className={live ? "h-[230svh] squat:h-auto" : ""} style={{ "--accent": project.accent } as React.CSSProperties}>
      <div className={`flex flex-col px-gutter pb-[3svh] pt-[max(4.6rem,9svh)] landscape:lg:grid landscape:lg:grid-cols-[minmax(15rem,21vw)_1fr] landscape:lg:grid-rows-[auto_1fr] landscape:lg:gap-x-[3.5vw] landscape:lg:pb-[5svh] ${live ? "sticky top-0 h-svh squat:static squat:h-auto" : "min-h-svh"}`}>
        <h3 id={`${project.slug}-name`} className="wide whitespace-nowrap text-[min(11.4vw,7.4svh)] font-medium leading-none tracking-[-0.045em] text-white landscape:lg:col-span-2 landscape:lg:text-[min(7.6vw,13svh)]">
          {project.name}
        </h3>

        <div className="flex min-h-0 flex-col landscape:lg:pt-[4svh]">
          <p className="mt-3 text-balance text-body leading-snug landscape:lg:mt-0 landscape:lg:text-lead landscape:lg:leading-[1.4] landscape:lg:short:text-body">{project.description}</p>

          <div role="group" aria-label="Choose a view" className="mt-[2.2svh] flex gap-x-5 border-b border-seam landscape:lg:mt-[4.5svh] landscape:lg:flex-col landscape:lg:border-0">
            {views.filter((v) => v.id !== "system" || project.system).map((v) => (
              <button
                key={v.id} type="button" aria-pressed={view === v.id} onClick={() => show(v.id)}
                className="group relative whitespace-nowrap py-2.5 text-left text-[0.9375rem] text-silver transition-colors duration-300 hover:text-white aria-pressed:text-white landscape:lg:py-2 landscape:lg:short:py-1 landscape:lg:text-[clamp(1.0625rem,1.45vw,1.5rem)] landscape:lg:font-medium"
              >
                <span className="landscape:lg:hidden">{v.name.split(" ")[0]}</span>
                <span className="hidden landscape:lg:inline">{v.name}</span>
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-(--accent) transition-transform duration-700 ease-draw group-aria-pressed:scale-x-100 landscape:lg:bottom-1 landscape:lg:h-px" />
              </button>
            ))}
          </div>

          <div className="mt-auto hidden pt-6 landscape:lg:block"><Actions project={project} /></div>
        </div>

        <div className="relative mt-[2svh] min-h-0 flex-1 squat:h-[115svh] squat:flex-none landscape:lg:mt-[4svh]">
          <div className={`${layer("web")} grid place-items-center landscape:lg:place-items-end landscape:lg:content-center`} aria-hidden={view !== "web"}>
            <div className="w-[min(100%,108svh)]">
              <BrowserFrame shots={project.screenshots.web} address={project.liveUrl?.replace("https://", "") ?? ""} picture={webBox} sizes="(orientation: portrait) 92vw, 68vw" shown={view === "web" && ready} />
            </div>
          </div>

          <div className={`${layer("android")} grid place-items-center [perspective:1400px]`} aria-hidden={view !== "android"} onPointerMove={lean}>
            <div ref={tilt} className="relative h-[96%] max-h-[44rem] [transform-style:preserve-3d]">
              <Phone shot={project.screenshots.android[0]} picture={phoneBox} sizes="22rem" className="h-full" />
              {project.screenshots.android.slice(1, 3).map((s, i) => (
                <div key={s.src} className={`absolute top-[7%] h-[86%] transition-transform duration-1200 ease-pour [transform-style:preserve-3d] ${i ? "left-[88%]" : "right-[88%]"}`}
                  style={{ transform: view === "android" && ready ? `translateZ(-90px) rotateY(${i ? -24 : 24}deg)` : `translateX(${i ? -70 : 70}%) translateZ(-200px)` }}>
                  <Phone shot={s} sizes="18rem" className="h-full" />
                </div>
              ))}
            </div>
          </div>

          {project.system && (
            <div className={`${layer("system")} flex flex-col gap-4 landscape:lg:flex-row landscape:lg:gap-[2vw]`} aria-hidden={view !== "system"}>
              <SystemMap system={project.system} lit={nodes} picture={mapBox} drawn={!live} className="min-h-0 flex-1 max-landscape:mb-8 landscape:lg:mb-[4svh]" />
              <ul className="grid shrink-0 grid-cols-2 gap-x-4 text-label landscape:lg:flex landscape:lg:w-[17vw] landscape:lg:flex-col landscape:lg:justify-center landscape:lg:text-[clamp(0.8125rem,1vw,1rem)]" onPointerLeave={() => light(null)}>
                {project.highlights.map((h, i) => (
                  <li key={h.name}>
                    <button
                      type="button" aria-pressed={held === i} tabIndex={view === "system" ? undefined : -1}
                      onPointerEnter={(e) => { if (e.pointerType === "mouse") light(i); }} onFocus={() => light(i)} onBlur={() => light(null)} onClick={() => hold(held === i ? null : i)}
                      className={`w-full py-[0.7svh] text-left leading-snug transition-colors duration-300 landscape:lg:py-[1.05svh] ${chosen === i ? "text-white" : chosen === null ? "text-silver" : "text-ash"}`}
                    >
                      {h.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-[2svh] landscape:lg:hidden"><Actions project={project} /></div>
      </div>
    </article>
  );
}

function Actions({ project }: { project: Project }) {
  const external = { target: "_blank", rel: "noreferrer" } as const;
  const small = "inline-flex items-center gap-2 py-2 text-[0.9375rem] text-white underline decoration-ash/60 underline-offset-[6px] transition-colors hover:decoration-white";
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-1 landscape:lg:flex-col landscape:lg:items-start">
      {project.liveUrl && <MagneticLink href={project.liveUrl} {...external}>Visit Live Website</MagneticLink>}
      {project.playUrl && <a href={project.playUrl} {...external} className={small}><PlayMark />Get it on Google Play</a>}
      {project.githubUrl && <a href={project.githubUrl} {...external} className={small}>View Source Code<ArrowUpRight aria-hidden className="size-4" /></a>}
      <Link href={`/projects/${project.slug}`} className={small}>Read the case study</Link>
    </div>
  );
}
