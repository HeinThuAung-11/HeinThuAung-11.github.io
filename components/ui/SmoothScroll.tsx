"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useLive } from "@/hooks/useLive";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** One clock: Lenis is stepped by GSAP, so scroll and scrubbed motion agree. */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const live = useLive();
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.095, anchors: { duration: 2.2 } });
    const step = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(step);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(step);
      lenis.destroy();
    };
  }, [reduced]);
  // Sections change height with the kind of visitor and with the typeface.
  useEffect(() => {
    ScrollTrigger.refresh();
    // A link such as /#projects was resolved before the sections had their final height.
    const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
    if (target && performance.now() < 8000) target.scrollIntoView({ behavior: "instant" });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, [live]);
  return null;
}
