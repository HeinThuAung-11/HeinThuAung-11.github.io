"use client";
import type { RefObject } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { enterScene, matter, type Scene } from "@/lib/matter";

/** Hands the particles to a section while it holds the middle of the screen. */
export function useScene(ref: RefObject<HTMLElement | null>, scene: Scene) {
  useGSAP(() => {
    ScrollTrigger.create({
      trigger: ref.current, start: "top 60%", end: "bottom 60%",
      onToggle: (self) => { if (self.isActive) enterScene(scene); },
    });
    ScrollTrigger.create({
      trigger: ref.current, start: "top top", end: "bottom bottom",
      onUpdate: (self) => { matter.progress[scene] = self.progress; },
    });
  }, { dependencies: [scene] });
}
