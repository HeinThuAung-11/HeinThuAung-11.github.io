import Image from "next/image";
import type { Ref } from "react";
import type { Shot } from "@/data/projects";

/** Titanium edge, thin bezel, and layers behind the glass so it has a side when it turns. */
export function Phone({ shot, picture, sizes, className = "" }: { shot: Shot; picture?: Ref<HTMLDivElement>; sizes: string; className?: string }) {
  return (
    <div className={`relative aspect-[1132/2392] [transform-style:preserve-3d] ${className}`}>
      {[1, 2, 3, 4, 5, 6].map((d) => (
        <span key={d} aria-hidden className="absolute inset-0 rounded-[13.5%/6.4%] bg-[#4d5160]" style={{ transform: `translateZ(${-d * 1.6}px)` }} />
      ))}
      <div className="absolute inset-0 rounded-[13.5%/6.4%] bg-[linear-gradient(115deg,#8d93a6,#2c2f3a_18%,#5e6374_52%,#22242d_80%,#9aa0b2)] p-[0.7%]">
        <div className="size-full rounded-[12.8%/6%] bg-black p-[1.7%]">
          <div ref={picture} className="relative size-full overflow-hidden rounded-[11%/5.1%] bg-[#0a0c16]">
            <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} className="size-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
}
