"use client";
import { useRef } from "react";
import { Still } from "@/components/three/Still";
import { LitText } from "@/components/transitions/LitText";
import { useStage } from "@/hooks/useLive";
import { useScene } from "@/hooks/useScene";
import { gsap, useGSAP } from "@/lib/gsap";

const LINES = ["Curiosity", "drives the", "architecture."];
const DEGREES = [
  { grade: "Distinction", degree: "MSc Computer Science", place: "Coventry University", side: "ml-0" },
  { grade: "First Class", degree: "BSc Computing, with Honours", place: "Edinburgh Napier University", side: "lg:ml-[14vw]" },
];

/** Scene 02. The hole has become a city; the page explains who builds. */
export function About() {
  const root = useRef<HTMLElement>(null);
  const stage = useStage();
  useScene(root, "about");

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      // Type builds up as the towers do: condensed to full width.
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 85%", end: "top -10%", scrub: true } });
      gsap.utils.toArray<HTMLElement>("[data-stretch]", root.current).forEach((el, i) => {
        tl.fromTo(el, { fontStretch: "75%", opacity: 0, yPercent: 45 }, { fontStretch: "125%", opacity: 1, yPercent: 0, duration: 1, ease: "power2.out" }, i * 0.16);
      });
      gsap.utils.toArray<HTMLElement>("[data-grade]", root.current).forEach((el) => {
        gsap.fromTo(el, { fontStretch: "75%", opacity: 0.1 }, { fontStretch: "125%", opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 50%", scrub: true } });
      });
    });
  }, { scope: root });

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="relative z-20">
      {stage === "still" && <Still scene="city" className="-z-10" />}
      <div className="h-[150svh] motion-reduce:h-auto motion-reduce:py-[20svh]">
        <div className="sticky top-0 flex h-svh items-center px-gutter motion-reduce:static motion-reduce:h-auto">
          <h2 id="about-title" aria-label={LINES.join(" ")} className="wide text-title font-medium text-white">
            {LINES.map((l, i) => (
              <span aria-hidden key={l} data-stretch className="block origin-left whitespace-nowrap" style={{ marginLeft: `${[0, 1.1, 0.35][i]}em` }}>{l}</span>
            ))}
          </h2>
        </div>
      </div>

      <div className="px-gutter pb-[38svh] pt-[12svh]">
        <LitText
          className="max-w-[21em] text-[clamp(1.55rem,3.3vw,3.7rem)] font-medium leading-[1.16] tracking-[-0.025em] text-white"
          text="I’m a software engineer who enjoys building complete digital products, scalable systems and polished user experiences."
        />
        <div className="mt-[16svh] lg:ml-[24vw]">
          <p className="max-w-[27rem] text-pretty text-lead">
            I started in frontend at Juncture, building a recruitment platform and an online store. Now I build and run MetaRecharge, a digital marketplace with real customers, from the checkout button to the jobs that run behind it.
          </p>
        </div>

        <dl className="mt-[24svh] space-y-[9svh]">
          {DEGREES.map((d) => (
            <div key={d.grade} className={`flex flex-col-reverse gap-4 ${d.side}`}>
              <dt className="flex flex-wrap gap-x-10 gap-y-1 text-lead max-md:text-body">
                <span className="text-white">{d.degree}</span>
                <span>{d.place}</span>
              </dt>
              <dd data-grade className="wide origin-left whitespace-nowrap text-title font-medium text-white">{d.grade}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
