"use client";
import { useRef } from "react";
import { Still } from "@/components/three/Still";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { contactHref, personal } from "@/data/personal";
import { useStage } from "@/hooks/useLive";
import { useScene } from "@/hooks/useScene";
import { gsap, useGSAP } from "@/lib/gsap";

const LINES = ["Let’s create something", "worth experiencing."];
const rows: { name: string; href: string | null; download?: boolean }[] = [
  { name: "Email", href: personal.email && `mailto:${personal.email}` },
  { name: "GitHub", href: personal.github },
  { name: "LinkedIn", href: personal.linkedin },
  { name: "Download CV", href: personal.cv, download: !personal.cv?.startsWith("http") },
];

/** Scene 06. The hole comes back, and lets go. */
export function Contact() {
  const root = useRef<HTMLElement>(null);
  const stage = useStage();
  useScene(root, "contact");

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-close]", { yPercent: 115, duration: 1.4, ease: "expo.out", stagger: 0.12, scrollTrigger: { trigger: root.current, start: "top 45%", toggleActions: "play none none reverse" } });
      gsap.from("[data-after]", { opacity: 0, y: 24, duration: 1.1, ease: "expo.out", stagger: 0.09, delay: 0.35, scrollTrigger: { trigger: root.current, start: "top 45%", toggleActions: "play none none reverse" } });
    });
  }, { scope: root });

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className={`relative z-20 ${stage === "live" ? "h-[230svh]" : ""}`}>
      {stage === "still" && <Still scene="end" className="-z-10" />}
      <div className="sticky top-0 flex min-h-svh flex-col justify-end px-gutter pb-[4svh]">
        <h2 id="contact-title" aria-label={LINES.join(" ")} className="wide text-[clamp(1.6rem,min(6.6vw,13svh),8.4rem)] font-medium leading-[0.98] tracking-[-0.048em] text-white portrait:text-[min(10.6vw,6.4svh)]">
          {LINES.map((l) => <span aria-hidden key={l} className="-mb-[0.2em] block overflow-hidden pb-[0.2em] landscape:whitespace-nowrap"><span data-close className="block">{l}</span></span>)}
        </h2>
        <div className="mt-[4.5svh] flex flex-col gap-x-16 gap-y-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p data-after className="max-w-[29rem] text-pretty text-lead max-md:text-body">Have an ambitious idea, an interesting challenge or a product worth building? Let’s talk.</p>
            <div data-after className="mt-6"><MagneticLink href={contactHref} {...(personal.email ? {} : { target: "_blank", rel: "noreferrer" })}>Start a conversation</MagneticLink></div>
          </div>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-1 text-lead sm:flex sm:flex-wrap sm:gap-x-9">
            {rows.map((r) => (
              <li key={r.name} data-after>
                {r.href
                  ? <a href={r.href} {...(r.download ? { download: true } : r.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="inline-block py-2 text-white underline decoration-ash/60 underline-offset-[7px] transition-colors hover:decoration-white">{r.name}</a>
                  : <span className="inline-block py-2 text-ash">{r.name}, soon</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
