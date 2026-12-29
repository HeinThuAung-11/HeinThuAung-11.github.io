"use client";
import { useReducedMotion } from "./useReducedMotion";
import { useWebGL } from "./useWebGL";

/** "live" once the particle stage is running, "still" when it never will, "pending" until that is known. */
export function useStage(): "pending" | "live" | "still" {
  const support = useWebGL();
  const reduced = useReducedMotion();
  if (support === "pending") return "pending";
  return support === "none" || reduced ? "still" : "live";
}

export const useLive = () => useStage() === "live";
