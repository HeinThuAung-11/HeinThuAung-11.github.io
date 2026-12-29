"use client";
import { useRef } from "react";
import { personal } from "@/data/personal";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { gsap, useGSAP } from "@/lib/gsap";
import { matter } from "@/lib/matter";
import { useScene } from "@/hooks/useScene";
import { useWebGL } from "@/hooks/useWebGL";

/** Per-glyph spans so letters can move; the words stay intact for wrapping. */
function Line({ text }: { text: string }) {
  return (
    <span data-line className="block whitespace-nowrap will-change-transform">
      <span data-mask className="-mb-[0.24em] block overflow-hidden pb-[0.24em] pr-[0.1em]">
        {Array.from(text, (c, i) => (
          <span key={i} data-char className="inline-block whitespace-pre">{c}</span>
        ))}
      </span>
    </span>
  );
}

const headlineBox = "absolute inset-x-gutter top-[calc(50%-1svh)] -translate-y-1/2 portrait:top-[63%] md:portrait:top-[66%] [@media(orientation:portrait)_and_(max-height:700px)]:top-[60%]";
const headlineType = "wide text-monument font-medium";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const support = useWebGL();
  useScene(root, "home");

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      gsap.set(q(".await-intro"), { opacity: 1, animation: "none" });

      // Where each glyph rests, measured before anything moves it.
      const glyphs = q("[data-back] [data-char]");
      const offset = (el: Element, axis: "x" | "y") => {
        const box = el.getBoundingClientRect(), stage = q("[data-back]")[0].getBoundingClientRect();
        const moved = Number(gsap.getProperty(el, axis)) + (axis === "y" ? (box.height * Number(gsap.getProperty(el, "yPercent"))) / 100 : 0);
        return axis === "x"
          ? window.innerWidth / 2 - (box.left + box.width / 2 - moved)
          : window.innerHeight / 2 - (box.top - stage.top + box.height / 2 - moved);
      };

      // Entrance. Filled and outlined glyphs share one clock, so they stay fused.
      for (const layer of [glyphs, q("[data-front] [data-char]")]) {
        gsap.from(layer, { yPercent: 118, rotate: 5, transformOrigin: "0% 100%", duration: 1.35, ease: "expo.out", stagger: 0.017, delay: 0.25 });
      }
      gsap.from(q("[data-rise]"), { y: 22, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.09, delay: 0.95 });

      // Departure. The hole swings to the middle of the screen and the headline
      // falls in, nearest letters first. x and y ease apart, so each one curves.
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true,
          onUpdate: (self) => { matter.progress.home = self.progress; },
        },
      });
      tl.to(q("[data-exit]"), { autoAlpha: 0, y: -36, duration: 0.12, stagger: 0.012 }, 0.01);
      tl.to(q("[data-front]"), { opacity: 0, duration: 0.035 }, 0.012);
      tl.set(q("[data-back] [data-mask]"), { overflow: "visible" }, 0.02);
      const reach = Math.hypot(window.innerWidth, window.innerHeight) / 2;
      glyphs.forEach((el) => {
        const far = Math.min(1, Math.hypot(offset(el, "x"), offset(el, "y")) / reach);
        const at = 0.03 + far * 0.085, duration = 0.135;
        tl.to(el, { x: () => offset(el, "x"), duration, ease: "power3.in" }, at)
          .to(el, { y: () => offset(el, "y"), duration, ease: "power1.in" }, at)
          .to(el, { scale: 0, duration, ease: "power2.in" }, at);
      });
      tl.set({}, {}, 1);
    });
  }, { scope: root });

  return (
    <section ref={root} id="home" aria-label="Introduction" className={`relative motion-reduce:h-svh ${support === "none" ? "h-svh" : "h-[420svh]"}`}>
      {/* Behind the particles */}
      <div data-back className="sticky top-0 z-0 h-svh overflow-hidden">
        <div className={headlineBox}>
          <h1 data-headline className={`${headlineType} await-intro w-fit text-white`} aria-label={personal.headline.join(" ")}>
            <span aria-hidden>{personal.headline.map((l) => <Line key={l} text={l} />)}</span>
          </h1>
        </div>
      </div>

      {/* Traced over the particles: invisible on the white fill, a drawn line where grains cover it. */}
      <div data-front aria-hidden className="pointer-events-none sticky top-0 z-20 -mt-[100svh] h-svh overflow-hidden">
        <div className={headlineBox}>
          <div className={`${headlineType} outline-type await-intro select-none`}>
            {personal.headline.map((l) => <Line key={l} text={l} />)}
          </div>
        </div>
      </div>

      {/* Interface */}
      <div className="pointer-events-none sticky top-0 z-20 -mt-[100svh] h-svh overflow-hidden">
        <div className={headlineBox}>
          <p data-exit className="absolute bottom-full mb-[clamp(1rem,2.6svh,2rem)] text-label text-silver">
            <span data-rise className="await-intro block uppercase tracking-[0.04em] max-md:max-w-[17rem] max-md:text-[0.75rem]">{personal.role}</span>
          </p>
          <div aria-hidden className={`${headlineType} invisible`}>{personal.headline.map((l) => <span key={l} className="block">&nbsp;</span>)}</div>
        </div>

        <div className="absolute inset-x-gutter bottom-[clamp(1.5rem,4.5svh,3rem)] flex items-end justify-between gap-8">
          <div className="flex flex-col gap-x-14 gap-y-5 lg:flex-row lg:items-center">
            <div data-exit><p data-rise className="await-intro max-w-[25rem] text-balance text-lead text-silver max-md:text-body">{personal.intro}</p></div>
            <div data-exit className="pointer-events-auto">
              <div data-rise className="await-intro flex items-center gap-4 sm:gap-7">
                <MagneticLink href="#projects">Explore Selected Work</MagneticLink>
                <MagneticLink variant="line" href="#contact">
                  Let&rsquo;s Connect
                </MagneticLink>
              </div>
            </div>
          </div>
          <div data-exit aria-hidden className="max-md:hidden">
            <div data-rise className="await-intro flex items-end gap-3 text-label text-ash">
              Scroll
              <span className="block h-14 w-[3px] overflow-hidden rounded-full bg-seam">
                <span className="block h-[12%] w-full animate-bead rounded-full bg-white" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
