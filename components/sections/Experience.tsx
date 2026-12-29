"use client";
import { useRef } from "react";
import { chapters } from "@/data/experience";
import { useScene } from "@/hooks/useScene";
import { gsap, useGSAP } from "@/lib/gsap";

/** Scene 05. On wide screens time runs sideways, along a stream of particles. */
export function Experience() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  useScene(root, "experience");

  useGSAP(() => {
    gsap.matchMedia().add("(min-width: 64rem) and (orientation: landscape) and (prefers-reduced-motion: no-preference)", () => {
      const run = () => track.current!.scrollWidth - window.innerWidth;
      const slide = gsap.to(track.current, { x: () => -run(), ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });
      gsap.utils.toArray<HTMLElement>("[data-year]", root.current).forEach((el) => {
        gsap.fromTo(el, { fontStretch: "75%", opacity: 0.12 }, { fontStretch: "125%", opacity: 1, ease: "none", scrollTrigger: { trigger: el, containerAnimation: slide, start: "left 98%", end: "left 58%", scrub: true } });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="relative z-20 max-lg:py-[16svh] ride:h-[380svh]">
      <div className="ride:sticky ride:top-0 ride:flex ride:h-svh ride:items-center ride:overflow-hidden">
        <ol ref={track} className="space-y-[13svh] pl-[21vw] pr-gutter landscape:pl-gutter ride:flex ride:w-max ride:space-y-0 ride:pl-gutter ride:pr-[24vw] ride:will-change-transform">
          <li className="ride:w-[50vw] ride:shrink-0">
            <h2 id="experience-title" className="wide text-title font-medium text-white">Work and<br />study so far.</h2>
          </li>
          {chapters.map((c) => (
            <li key={c.title} className="ride:flex ride:h-[74svh] ride:w-[43vw] ride:shrink-0 ride:flex-col ride:justify-between">
              <p data-year aria-hidden className="wide origin-left text-title font-medium leading-none text-white ride:text-monument">{c.year}</p>
              <div className="mt-4 max-w-[25rem] ride:mt-0">
                <p className="text-label text-ash">{c.period}</p>
                <h3 className="mt-2 text-balance text-[clamp(1.25rem,1.75vw,1.9rem)] font-medium leading-[1.15] tracking-[-0.02em] text-white">{c.title}</h3>
                <p className="mt-1 text-white">{c.place}</p>
                <p className="mt-3 leading-normal">{c.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
