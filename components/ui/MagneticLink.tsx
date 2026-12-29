"use client";
import { useRef, type ComponentProps } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Props = Omit<ComponentProps<"a">, "ref"> & { variant?: "solid" | "line" };

const spring = { stiffness: 220, damping: 18, mass: 0.6 };

/** Leans toward the pointer. The solid variant floods from the point of entry. */
export function MagneticLink({ variant = "solid", className = "", children, ...rest }: Props) {
  const box = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, spring);
  const y = useSpring(ty, spring);

  const place = (e: React.PointerEvent) => {
    const el = box.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--fx", `${e.clientX - r.left}px`);
    el.style.setProperty("--fy", `${e.clientY - r.top}px`);
    if (reduced) return;
    tx.set((e.clientX - r.left - r.width / 2) * 0.22);
    ty.set((e.clientY - r.top - r.height / 2) * 0.3);
  };
  const rest0 = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") { tx.set(0); ty.set(0); }
  };

  return (
    <motion.span ref={box} style={{ x, y }} onPointerEnter={place} onPointerMove={place} onPointerLeave={rest0} className="inline-block">
      <a
        {...rest}
        className={
          variant === "solid"
            ? `group relative isolate inline-flex h-13 items-center whitespace-nowrap overflow-hidden rounded-full bg-white px-5 text-[0.875rem] sm:px-7 sm:text-[0.9375rem] font-medium text-void transition-colors duration-300 hover:text-white focus-visible:rounded-full ${className}`
            : `group relative inline-flex h-13 items-center whitespace-nowrap text-[0.875rem] font-medium text-white sm:text-[0.9375rem] ${className}`
        }
      >
        {variant === "solid" && (
          <span aria-hidden className="absolute left-(--fx,50%) top-(--fy,50%) -z-10 aspect-square w-[230%] -translate-1/2 scale-0 rounded-full bg-electric transition-transform duration-700 ease-pour group-hover:scale-100" />
        )}
        {variant === "line" ? (
          <span className="relative">
            {children}
            <span aria-hidden className="absolute inset-x-0 -bottom-1 h-px origin-right bg-white transition-transform duration-500 ease-draw group-hover:scale-x-0" />
            <span aria-hidden className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-volt transition-transform delay-150 duration-500 ease-draw group-hover:scale-x-100" />
          </span>
        ) : children}
      </a>
    </motion.span>
  );
}
