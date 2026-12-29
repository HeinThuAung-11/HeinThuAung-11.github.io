import type { Metadata } from "next";
import Link from "next/link";
import { MagneticLink } from "@/components/ui/MagneticLink";

export const metadata: Metadata = { title: "Design system — Digital Matter", robots: { index: false } };

const ink = [
  { name: "Void", hex: "#050609", role: "The page. A cold near-black.", chip: "bg-void" },
  { name: "Seam", hex: "#23272F", role: "Hairlines and tracks.", chip: "bg-seam" },
  { name: "Ash", hex: "#979EAC", role: "Secondary text.", chip: "bg-ash" },
  { name: "Silver", hex: "#C9CED8", role: "Running text.", chip: "bg-silver" },
  { name: "White", hex: "#F4F6FA", role: "Display type and the primary action.", chip: "bg-white" },
];
const lamps = [
  { name: "Electric", hex: "#2E5BFF", role: "Wall light, right. In the interface: hover floods and selection.", chip: "bg-electric" },
  { name: "Volt", hex: "#8FA9FF", role: "Electric, light enough to read. Focus rings.", chip: "bg-volt" },
  { name: "Violet", hex: "#7B4DFF", role: "Light from below. Never text.", chip: "bg-violet" },
  { name: "Ember", hex: "#FF9A56", role: "Heat at the edge of the hole.", chip: "bg-ember" },
];
const type = [
  { name: "Monument", spec: "Expanded 500, 0.93 leading, −5.2% tracking", cls: "wide text-monument font-medium text-white", sample: "Beyond" },
  { name: "Title", spec: "Expanded 500, 0.95 leading, −4.5% tracking", cls: "wide text-title font-medium text-white", sample: "Curiosity" },
  { name: "Lead", spec: "Normal 400, 1.45 leading", cls: "max-w-[30rem] text-lead text-silver", sample: "Engineering ambitious ideas into meaningful digital experiences, products and systems." },
  { name: "Label", spec: "Normal 400, 13 px", cls: "text-label text-ash", sample: "Next.js, React Three Fiber, GLSL" },
];
const motion = [
  { name: "Pour", spec: "cubic-bezier(0.16, 1, 0.3, 1)", role: "Arrivals. Fast in, long settle.", ease: "group-hover:ease-pour" },
  { name: "Draw", spec: "cubic-bezier(0.7, 0, 0.2, 1)", role: "Lines and wipes.", ease: "group-hover:ease-draw" },
];

function Swatches({ items }: { items: typeof ink }) {
  return (
    <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((c) => (
        <li key={c.name}>
          <span aria-hidden className={`block h-20 rounded-full border border-seam ${c.chip}`} />
          <p className="mt-4 text-white">{c.name} <span className="text-ash">{c.hex}</span></p>
          <p className="mt-1 max-w-[17rem] text-label text-ash">{c.role}</p>
        </li>
      ))}
    </ul>
  );
}

const head = "wide mb-10 text-lead font-medium text-white";

export default function SystemPage() {
  return (
    <main className="px-gutter py-10">
      <Link href="/" className="text-label text-silver underline decoration-seam underline-offset-4 hover:text-white">Back to the portfolio</Link>
      <h1 className="wide mt-16 text-title font-medium text-white">Digital Matter</h1>
      <p className="mt-6 max-w-[36rem] text-lead">One typeface and one source of light. Colour belongs to the particles, and inside a showcase to the project. The interface stays white on near-black.</p>

      <section className="mt-28"><h2 className={head}>Ink</h2><Swatches items={ink} /></section>
      <section className="mt-24"><h2 className={head}>Lamps</h2><Swatches items={lamps} /></section>

      <section className="mt-28">
        <h2 className={head}>Type: Hubot Sans, on its width axis</h2>
        <dl>
          {type.map((t) => (
            <div key={t.name} className="grid items-baseline gap-4 border-t border-seam py-9 lg:grid-cols-[17rem_1fr]">
              <dt className="text-label"><span className="block text-white">{t.name}</span><span className="text-ash">{t.spec}</span></dt>
              <dd className={`min-w-0 ${t.cls}`}>{t.sample}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-28 grid gap-16 lg:grid-cols-2">
        <div>
          <h2 className={head}>Actions</h2>
          <div className="flex flex-wrap items-center gap-8">
            <MagneticLink href="#actions" id="actions">Primary</MagneticLink>
            <MagneticLink href="#actions" variant="line">Secondary</MagneticLink>
          </div>
          <p className="mt-6 max-w-[26rem] text-label text-ash">Round, like a single grain drawn out. The primary floods with electric from wherever the pointer enters.</p>
        </div>
        <div>
          <h2 className={head}>Motion</h2>
          <ul className="space-y-7">
            {motion.map((m) => (
              <li key={m.name} className="group">
                <span aria-hidden className="block h-3 rounded-full bg-seam">
                  <span className={`block h-3 w-[8%] rounded-full bg-white transition-[width] duration-1000 group-hover:w-full ${m.ease}`} />
                </span>
                <p className="mt-3 text-label"><span className="text-white">{m.name}</span> <span className="text-ash">{m.spec}. {m.role}</span></p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
