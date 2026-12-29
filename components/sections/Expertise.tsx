"use client";
import { useEffect, useRef, useState } from "react";
import { categories, neighbours, technologies, type Category } from "@/data/technologies";
import { useLive } from "@/hooks/useLive";
import { useScene } from "@/hooks/useScene";
import { setLit, setPlace, useCurrentScene } from "@/lib/matter";

const dot: Record<Category, string> = { Frontend: "bg-electric", Backend: "bg-white", Infrastructure: "bg-violet" };
const byId = (id: string | null) => technologies.find((t) => t.id === id);

/** Scene 04. Particles are the stars and the lines between them; these are their names. */
export function Expertise() {
  const root = useRef<HTMLElement>(null);
  const names = useRef<(HTMLButtonElement | null)[]>([]);
  const live = useLive();
  const here = useCurrentScene() === "expertise";
  const [over, setOver] = useState<string | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [group, setGroup] = useState<Category | null>(null);
  useScene(root, "expertise");

  const active = byId(over ?? held);
  const lit = active ? neighbours(active.id) : group ? new Set(technologies.filter((t) => t.category === group).map((t) => t.id)) : null;
  const key = lit ? [...lit].join() : "";

  useEffect(() => {
    if (here) setLit(key ? new Set(key.split(",")) : null);
  }, [here, key]);

  // Names ride on the renderer's own numbers, outside React.
  useEffect(() => {
    if (!live || !here) return;
    setPlace((i, x, y, near) => {
      const el = names.current[i];
      if (!el) return;
      const flip = x + 24 + el.offsetWidth > window.innerWidth;
      el.style.transform = `translate(${x}px, ${y}px) translate(${flip ? "calc(-100% - 1.3vw)" : "1.3vw"}, -50%)`;
      el.style.zIndex = String(Math.round(near * 10) + 20);
    });
    return () => setPlace(null);
  }, [live, here]);

  const legend = (
    <ul className="flex flex-wrap gap-x-6 gap-y-1 squat:gap-x-3">
      {categories.map((c) => (
        <li key={c}>
          <button type="button" aria-pressed={group === c} onClick={() => { setGroup(group === c ? null : c); setHeld(null); }} className="flex items-center gap-2.5 py-2 text-[0.9375rem] squat:gap-1.5 squat:text-label text-silver transition-colors hover:text-white aria-pressed:text-white">
            <span aria-hidden className={`size-2 rounded-full ${dot[c]}`} />{c}
          </button>
        </li>
      ))}
    </ul>
  );

  if (!live) {
    return (
      <section ref={root} id="expertise" aria-labelledby="expertise-title" className="relative z-20 px-gutter py-[18svh]">
        <h2 id="expertise-title" className="wide text-title font-medium text-white">It all connects.</h2>
        {categories.map((c) => (
          <div key={c} className="mt-20">
            <h3 className="wide mb-6 text-lead font-medium text-white">{c}</h3>
            <dl className="grid gap-x-12 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {technologies.filter((t) => t.category === c).map((t) => (
                <div key={t.id}><dt className="font-medium text-white">{t.name}</dt><dd className="mt-1 max-w-[24rem]">{t.about}</dd></div>
              ))}
            </dl>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={root} id="expertise" aria-labelledby="expertise-title" className="relative z-20 h-[240svh]">
      <div className="sticky top-0 h-svh overflow-hidden" onPointerLeave={() => setOver(null)}>
        <div className="pointer-events-none absolute inset-x-gutter bottom-[4.5svh] top-[max(5rem,12svh)] flex flex-col justify-between">
          <h2 id="expertise-title" className="wide text-title font-medium text-white portrait:hidden">It all<br />connects.</h2>
          <h2 aria-hidden className="wide text-[2.4rem] font-medium leading-none tracking-[-0.045em] text-white landscape:hidden">It all connects.</h2>
          <div className="pointer-events-auto max-w-[24rem] squat:max-w-[16rem] squat:[&_ul]:flex-nowrap">
            <div aria-live="polite" className="flex min-h-[8.2rem] flex-col justify-end">
              <p className="wide text-[clamp(1.375rem,1.9vw,2rem)] font-medium tracking-[-0.02em] text-white">{active?.name ?? group ?? ""}</p>
              <p className="mt-2 text-body leading-normal">
                {active?.about ?? (group ? technologies.filter((t) => t.category === group).map((t) => t.name).join(", ") + "." : "Pick a technology to see what I use it for, and what it works with.")}
              </p>
            </div>
            <div className="mt-3">{legend}</div>
          </div>
        </div>

        <ul aria-label="Technologies" className={`transition-opacity duration-700 ${here ? "" : "pointer-events-none opacity-0"}`}>
          {technologies.map((t, i) => (
            <li key={t.id}>
              <button
                ref={(el) => { names.current[i] = el; }} type="button" aria-pressed={held === t.id}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setOver(t.id); }} onPointerLeave={() => setOver(null)}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOver(t.id); }} onBlur={() => setOver(null)}
                onClick={() => { setHeld(held === t.id ? null : t.id); setGroup(null); }}
                className="absolute left-0 top-0 whitespace-nowrap p-2 text-[clamp(0.875rem,1.2vw,1.1875rem)] font-medium leading-none max-[22rem]:text-[0.75rem]"
              >
                <span className={`transition-[color,opacity] duration-400 [text-shadow:0_0_0.6em_var(--color-void),0_0_0.3em_var(--color-void)] ${!lit ? "text-white" : lit.has(t.id) ? "text-white" : "text-ash opacity-55"}`}>{t.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
