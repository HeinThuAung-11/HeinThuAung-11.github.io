import { useSyncExternalStore } from "react";

export const SCENES = ["home", "about", "projects", "expertise", "experience", "contact"] as const;
export type Scene = (typeof SCENES)[number];
export type View = "web" | "android" | "system";

/**
 * Shared, mutable signal bus between the DOM (GSAP, pointer) and the renderer.
 * Deliberately not React state: these values change every frame.
 */
export const matter = {
  /** Which section the particles are working for, and how far through it. */
  scene: "home" as Scene,
  progress: { home: 0, about: 0, projects: 0, expertise: 0, experience: 0, contact: 0 } as Record<Scene, number>,
  /** Intro: master dimmer and how firmly particles hold their form. */
  light: 0,
  assemble: 0,
  /** Projects: what is on show, and where its picture sits on screen, in CSS pixels. */
  view: "web" as View,
  frame: { x: 0, y: 0, width: 0, height: 0 },
  /** Lit nodes of the graph on show. null means none is singled out. */
  lit: null as ReadonlySet<string> | null,
  /** Expertise: called every frame with each node's place on screen. */
  place: null as ((index: number, x: number, y: number, near: number) => void) | null,
  /** Pointer in normalised device coordinates. */
  pointerX: 0,
  pointerY: 0,
  pointerOn: 0,
  /** Set to true on press; the renderer consumes it. */
  press: false,
  /** Read-only: share of full quality the renderer has settled on. */
  quality: 1,
};

export type Matter = typeof matter;

declare global {
  interface Window {
    __matter?: Matter;
  }
}

const listeners = new Set<() => void>();

export function enterScene(scene: Scene) {
  if (matter.scene === scene) return;
  matter.scene = scene;
  matter.lit = null;
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
/** The current section, for the few components that render differently by it. */
export const useCurrentScene = () => useSyncExternalStore<Scene>(subscribe, () => matter.scene, () => "home");

export const setView = (view: View) => void (matter.view = view);
export const setLit = (lit: ReadonlySet<string> | null) => void (matter.lit = lit);
export const setPlace = (place: typeof matter.place) => void (matter.place = place);
export function setFrame(el: Element) {
  const r = el.getBoundingClientRect();
  Object.assign(matter.frame, { x: r.x, y: r.y, width: r.width, height: r.height });
}
