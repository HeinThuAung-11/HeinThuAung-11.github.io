"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Wipes its contents open from one edge as they arrive. */
export function Unveil({ children, className = "", from = "bottom" }: { children: ReactNode; className?: string; from?: "bottom" | "left" }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(root.current,
        { clipPath: from === "left" ? "inset(-5% 100% -5% 0%)" : "inset(100% -5% -5% -5%)", y: from === "left" ? 0 : 50 },
        { clipPath: "inset(-5% -5% -5% -5%)", y: 0, duration: 1.25, ease: "power4.inOut", clearProps: "clipPath,transform", scrollTrigger: { trigger: root.current, start: "top 88%", once: true } });
    });
  }, { scope: root });
  return <div ref={root} className={className}>{children}</div>;
}
