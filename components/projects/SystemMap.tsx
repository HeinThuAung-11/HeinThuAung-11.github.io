import type { Ref } from "react";
import type { Project } from "@/data/projects";

type Props = { system: NonNullable<Project["system"]>; lit: ReadonlySet<string> | null; picture?: Ref<HTMLDivElement>; drawn: boolean; dots?: boolean; className?: string };

/** Names for the system map. The particles are the wiring; without them, plain lines are. */
export function SystemMap({ system, lit, picture, drawn, dots = drawn, className = "" }: Props) {
  const at = (id: string) => system.nodes.find((n) => n.id === id)!;
  const wires = (tall: boolean) => (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full ${tall ? "landscape:hidden" : "portrait:hidden"}`}>
      {system.links.map(([a, b]) => {
        const [p, q] = tall ? [at(a).atTall, at(b).atTall] : [at(a).at, at(b).at];
        const on = lit?.has(a) && lit.has(b);
        return <line key={a + b} x1={p[0] * 100} y1={p[1] * 100} x2={q[0] * 100} y2={q[1] * 100} vectorEffect="non-scaling-stroke" className={on ? "stroke-white" : "stroke-ash/50"} />;
      })}
    </svg>
  );
  return (
    <div ref={picture} className={`relative ${className}`}>
      {drawn && <>{wires(false)}{wires(true)}</>}
      <ul>
        {system.nodes.map((n) => (
          <li
            key={n.id}
            className={`absolute left-(--x) top-(--y) -translate-x-1/2 translate-y-[1.4rem] whitespace-nowrap text-center [text-shadow:0_0_0.5em_var(--color-void),0_0_0.25em_var(--color-void),0_0_0.15em_var(--color-void)] transition-opacity duration-500 portrait:left-(--tx) portrait:top-(--ty) ${lit && !lit.has(n.id) ? "opacity-45" : ""}`}
            style={{ "--x": `${n.at[0] * 100}%`, "--y": `${n.at[1] * 100}%`, "--tx": `${n.atTall[0] * 100}%`, "--ty": `${n.atTall[1] * 100}%` } as React.CSSProperties}
          >
            {dots && <span aria-hidden className="absolute -top-[1.4rem] left-1/2 size-2.5 -translate-1/2 rounded-full bg-(--accent,var(--color-white))" />}
            <span className="block text-[clamp(0.875rem,1.15vw,1.125rem)] font-medium leading-tight text-white">{n.name}</span>
            <span className="text-label text-silver max-sm:hidden">{n.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
