"use client";
import { useSyncExternalStore } from "react";

export type Tier = "high" | "medium" | "low";
export type WebGLSupport = "pending" | "none" | Tier;

let cached: WebGLSupport | undefined;

/** Reads the GPU once. Software rasterisers count as unsupported. */
function detect(): WebGLSupport {
  if (cached) return cached;
  const gl = document.createElement("canvas").getContext("webgl2", {
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return (cached = "none");
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (/swiftshader|llvmpipe|software/i.test(gpu)) return (cached = "none");

  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch || window.innerWidth < 768) return (cached = "low");
  if (/intel|mali|adreno|powervr/i.test(gpu)) return (cached = "medium");
  return (cached = "high");
}

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** The GPU went away mid-visit: everyone moves to the still version together. */
export function giveUp() {
  cached = "none";
  listeners.forEach((l) => l());
}

export function useWebGL(): WebGLSupport {
  return useSyncExternalStore<WebGLSupport>(subscribe, detect, () => "pending");
}
