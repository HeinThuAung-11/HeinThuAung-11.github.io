import { matter } from "@/lib/matter";

/** Feeds pointer and touch into the signal bus. Returns a disposer. */
export function trackPointer() {
  const ac = new AbortController();
  const opts = { passive: true, signal: ac.signal } as const;
  const move = (e: PointerEvent) => {
    matter.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    matter.pointerY = 1 - (e.clientY / window.innerHeight) * 2;
    matter.pointerOn = 1;
  };
  const release = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") matter.pointerOn = 0;
  };
  window.addEventListener("pointermove", move, opts);
  window.addEventListener("pointerdown", (e) => { move(e); matter.press = true; }, opts);
  window.addEventListener("pointerup", release, opts);
  window.addEventListener("pointercancel", release, opts);
  document.documentElement.addEventListener("pointerleave", () => (matter.pointerOn = 0), opts);
  return () => ac.abort();
}
