/**
 * Where every particle belongs, worked out once on the CPU. In the hole a
 * grain stores disc coordinates, which `shaders/blackhole.ts` turns into space
 * each frame. In scene 02 it stores a fixed point on a block of towers.
 */
type V3 = [number, number, number];
type Random = () => number;

function mulberry(seed: number): Random {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const gauss = (rnd: Random) => (rnd() + rnd() + rnd() + rnd() - 2) * 0.866;
const TAU = Math.PI * 2;

/** Radius, angle, part (0 disc, 1 underside image, 2 photon ring), drawn thread or skin. */
function sampleHole(rnd: Random) {
  const roll = rnd();
  if (roll < 0.05) return { r: rnd(), a: rnd() * TAU, part: 2, thread: true };
  const thread = rnd() < 0.42;
  // Threads sit in lanes, like grooves in the disc.
  const r = thread
    ? 0.92 + 1.7 * Math.pow(Math.floor(rnd() * 26) / 26, 1.35) + gauss(rnd) * 0.006
    : 0.92 + 1.75 * Math.pow(rnd(), 1.5);
  return { r, a: rnd() * TAU, part: roll < 0.22 ? 1 : 0, thread };
}

/** Scene 02: a block of towers, drawn mostly by its edges and floor lines. */
function createCity(rnd: Random) {
  const n = 9, pitch = 0.36, half = 0.115;
  const towers: { x: number; z: number; h: number; w: number }[] = [];
  let sum = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = (i - (n - 1) / 2) * pitch, z = (j - (n - 1) / 2) * pitch;
    const r = Math.hypot(x, z);
    if (r > 1.62) continue;
    const h = 0.18 + 2.5 * Math.exp(-r * r * 1.15) * (0.55 + 0.45 * rnd()) + 0.3 * rnd() * rnd();
    const w = h * half * 8 + half * half * 4 + 0.12;
    towers.push({ x, z, h, w });
    sum += w;
  }
  return (): { p: V3; n: V3 } => {
    let pick = rnd() * sum, t = towers[0];
    for (const tower of towers) { t = tower; pick -= tower.w; if (pick <= 0) break; }
    const base = -1.15;
    const s = () => (rnd() * 2 - 1) * half;
    const sign = () => (rnd() < 0.5 ? -1 : 1);
    const roll = rnd();
    if (roll < 0.40) { // vertical arrises
      const a = sign(), b = sign();
      return { p: [t.x + a * half, base + rnd() * t.h, t.z + b * half], n: [a * 0.7, 0.1, b * 0.7] };
    }
    if (roll < 0.62) { // floor plates: rings at a fixed storey height
      const storey = Math.min(Math.ceil(rnd() * (t.h / 0.14)) * 0.14, t.h);
      const a = sign();
      return rnd() < 0.5
        ? { p: [t.x + a * half, base + storey, t.z + s()], n: [a, 0.25, 0] }
        : { p: [t.x + s(), base + storey, t.z + a * half], n: [0, 0.25, a] };
    }
    if (roll < 0.72) return { p: [t.x + s(), base + t.h, t.z + s()], n: [0, 1, 0] };
    const a = sign();
    return rnd() < 0.5
      ? { p: [t.x + a * half, base + rnd() * t.h, t.z + s()], n: [a, 0, 0] }
      : { p: [t.x + s(), base + rnd() * t.h, t.z + a * half], n: [0, 0, a] };
  };
}

/** The first few particles are loose dust, bound to nothing. */
export const looseCount = (side: number) => Math.floor(side * side * 0.045);

/** seed: radius, angle, part, random. arch: xyz, kind (0 skin, 1 thread, 2 loose). archNormal: xyz, random. */
export function createForms(side: number) {
  const holeRnd = mulberry(286), cityRnd = mulberry(19);
  const city = createCity(cityRnd);
  const count = side * side, loose = looseCount(side);
  const seed = new Float32Array(count * 4), arch = new Float32Array(count * 4), archNormal = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const h = sampleHole(holeRnd), { p, n } = city();
    seed.set([h.r, h.a, h.part, holeRnd()], i * 4);
    arch.set([...p, i < loose ? 2 : h.thread ? 1 : 0], i * 4);
    archNormal.set([...n, cityRnd()], i * 4);
  }
  return { seed, arch, archNormal };
}
