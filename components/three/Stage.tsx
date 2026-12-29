"use client";
import { useCallback } from "react";
import dynamic from "next/dynamic";
import { gsap } from "@/lib/gsap";
import { matter } from "@/lib/matter";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { giveUp, useWebGL } from "@/hooks/useWebGL";
import { Still } from "./Still";

const MatterCanvas = dynamic(() => import("./MatterCanvas"), { ssr: false });

export function Stage() {
  const support = useWebGL();
  const reduced = useReducedMotion();

  // Light flickers on, and scattered dust is drawn into orbit.
  const onReady = useCallback(() => {
    if (process.env.NODE_ENV !== "production") window.__matter = matter;
    gsap.timeline()
      .to(matter, { keyframes: { light: [0, 0.35, 0.08, 0.55, 0.3, 1] }, duration: 2.1, ease: "power1.inOut" }, 0.1)
      .to(matter, { assemble: 1, duration: 3.2, ease: "power3.inOut" }, 0);
  }, []);
  if (support === "pending") return null;
  if (support === "none" || reduced) return <Still scene="horizon" eager className="z-10" />;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-10 h-lvh">
      <MatterCanvas tier={support} onReady={onReady} onLost={giveUp} />
    </div>
  );
}
