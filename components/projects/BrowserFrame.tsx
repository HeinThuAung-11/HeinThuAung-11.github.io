"use client";
import { useState, type Ref } from "react";
import Image from "next/image";
import type { Shot } from "@/data/projects";

/** A plain browser window. Its tabs are real tabs. */
export function BrowserFrame({ shots, address, picture, sizes, shown = true, eager = false }: { shots: readonly Shot[]; address: string; picture?: Ref<HTMLDivElement>; sizes: string; shown?: boolean; eager?: boolean }) {
  const [at, setAt] = useState(0);
  return (
    <div className="overflow-hidden rounded-[clamp(0.5rem,0.9vw,0.9rem)] bg-[#12141d] ring-1 ring-white/12 [box-shadow:0_2rem_7rem_-1rem_rgb(0_0_0/0.8)]">
      <div className="flex h-[clamp(2.25rem,2.9vw,2.75rem)] items-center gap-1 px-2 text-label">
        <div role="group" aria-label="Website pages" className="flex h-full items-end gap-0.5">
          {shots.map((s, i) => (
            <button key={s.label} type="button" aria-pressed={at === i} tabIndex={shown ? undefined : -1} onClick={() => setAt(i)} className="h-[84%] whitespace-nowrap rounded-t-lg px-3 text-ash transition-colors hover:text-white aria-pressed:bg-[#242838] aria-pressed:text-white sm:px-4">
              {s.label}
            </button>
          ))}
        </div>
        <span className="ml-auto pr-3 text-ash max-sm:hidden">{address}</span>
      </div>
      <div ref={picture} className="relative aspect-[8/5] overflow-hidden bg-[#0a0c16]">
        {shots.map((s, i) => (
          <Image
            key={s.src} src={s.src} alt={at === i ? s.alt : ""} aria-hidden={at !== i} width={s.width} height={s.height} sizes={sizes} loading={eager && i === 0 ? "eager" : "lazy"}
            className="absolute inset-0 size-full object-cover transition-[clip-path] duration-900 ease-draw"
            style={{ clipPath: at === i ? "inset(0 0 0 0)" : i < at ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }}
          />
        ))}
      </div>
    </div>
  );
}
