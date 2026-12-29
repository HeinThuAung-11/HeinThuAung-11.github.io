"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** A paragraph that comes up out of the dark one word at a time as it is scrolled. */
export function LitText({ text, className = "" }: { text: string; className?: string }) {
  const root = useRef<HTMLParagraphElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-word]", { opacity: 0.16 }, {
        opacity: 1, stagger: 0.08, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 82%", end: "bottom 48%", scrub: true },
      });
    });
  }, { scope: root });
  return (
    <p ref={root} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{text.split(" ").map((w, i) => <span key={i} data-word>{w} </span>)}</span>
    </p>
  );
}
