import { getImageProps } from "next/image";

/** Stills of the real render, transparent, for visitors who do not get the live one. */
export function Still({ scene, eager = false, className = "" }: { scene: "horizon" | "city" | "end"; eager?: boolean; className?: string }) {
  const common = { alt: "", sizes: "100vw", quality: 75 } as const;
  const wide = getImageProps({ ...common, src: `/images/${scene}-wide.webp`, width: 2400, height: 1500 }).props;
  const tall = getImageProps({ ...common, src: `/images/${scene}-tall.webp`, width: 1080, height: 2160 }).props;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 h-svh overflow-hidden ${className}`}>
      <picture>
        <source media="(orientation: portrait)" srcSet={tall.srcSet} sizes="100vw" />
        <img {...wide} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className="size-full object-cover" />
      </picture>
    </div>
  );
}
