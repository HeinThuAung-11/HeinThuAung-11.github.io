"use client";
import { useRef } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { personal } from "@/data/personal";
import { SCENES, useCurrentScene, type Scene } from "@/lib/matter";

const names: Record<Scene, string> = { home: "Home", about: "About", projects: "Projects", expertise: "Expertise", experience: "Experience", contact: "Contact" };

/** Floats over everything. One grain of light marks where you are. */
export function SiteHeader({ home = true }: { home?: boolean }) {
  const menu = useRef<HTMLDialogElement>(null);
  const scene = useCurrentScene();
  const active = home ? scene : null;
  const href = (s: Scene) => (home ? `#${s}` : `/#${s}`);
  const opening = !home || scene === "home";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-gutter pt-4 text-label md:pt-5">
      <Link
        href={home ? "#home" : "/"}
        className={`wide py-2 font-semibold tracking-tight text-white transition-opacity duration-500 ${opening ? "pointer-events-auto" : "pointer-events-none opacity-0"}`}
        tabIndex={opening ? undefined : -1}
        aria-hidden={!opening}
      >
        {personal.name}
      </Link>

      <nav aria-label="Main" className={`pointer-events-auto -mr-4 rounded-full transition-colors duration-700 max-md:hidden ${opening ? "" : "bg-void/70 backdrop-blur-md"}`}>
        <ul className="flex">
          {SCENES.map((s) => (
            <li key={s}>
              <a
                href={href(s)}
                aria-current={active === s ? "location" : undefined}
                className="relative block rounded-full px-4 py-2.5 text-silver transition-colors duration-300 hover:text-white aria-[current]:text-white"
              >
                {names[s]}
                {active === s && (
                  <motion.span layoutId="grain" transition={{ type: "spring", stiffness: 210, damping: 24 }} className="absolute inset-x-0 bottom-1 mx-auto block size-1 rounded-full bg-white shadow-[0_0_10px_3px_var(--color-electric)]" />
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <button type="button" onClick={() => menu.current?.showModal()} className={`pointer-events-auto -mr-4 rounded-full px-4 py-2.5 text-white md:hidden ${opening ? "" : "bg-void/70 backdrop-blur-md"}`}>
        Menu
      </button>
      <dialog ref={menu} aria-label="Menu" data-lenis-prevent className="menu pointer-events-auto m-0 h-dvh max-h-none w-screen max-w-none bg-electric p-0 text-white">
        <div className="flex h-full flex-col justify-between px-gutter pb-10 pt-4">
          <div className="flex items-center justify-between">
            <span className="wide font-semibold tracking-tight">{personal.name}</span>
            <button type="button" onClick={() => menu.current?.close()} className="-mr-4 rounded-full px-4 py-2.5 outline-white focus-visible:rounded-full focus-visible:outline-offset-[-4px]">Close</button>
          </div>
          <ul className="space-y-1">
            {SCENES.map((s) => (
              <li key={s}>
                <a href={href(s)} onClick={() => menu.current?.close()} aria-current={active === s ? "location" : undefined} className="wide block py-1 text-[clamp(2.2rem,11.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.045em] opacity-75 aria-[current]:opacity-100">
                  {names[s]}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex gap-7">
            <a href={personal.github} target="_blank" rel="noreferrer" className="py-2 underline underline-offset-4">GitHub</a>
            <a href={personal.linkedin} target="_blank" rel="noreferrer" className="py-2 underline underline-offset-4">LinkedIn</a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
