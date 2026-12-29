import * as THREE from "three";
import { featured } from "@/data/projects";
import { links, technologies } from "@/data/technologies";
import { GRAPH_WIDTH } from "../shaders/simulate";

type Graph = { ids: readonly string[]; links: readonly (readonly [number, number])[]; glow: Float32Array };

function index(ids: readonly string[], pairs: readonly (readonly [string, string])[]): Graph {
  return { ids, links: pairs.map(([a, b]) => [ids.indexOf(a), ids.indexOf(b)] as const), glow: new Float32Array(ids.length).fill(0.4) };
}

/** Nodes and links of the system map and the constellation, small enough to rewrite every frame. */
export class Graphs {
  readonly system: Graph;
  readonly sky: Graph;
  readonly texture: THREE.DataTexture;
  private readonly data = new Float32Array(GRAPH_WIDTH * 4 * 4);

  constructor() {
    const map = featured[0]?.system;
    this.system = index(map?.nodes.map((n) => n.id) ?? [], map?.links ?? []);
    this.sky = index(technologies.map((t) => t.id), links);
    this.texture = new THREE.DataTexture(this.data, GRAPH_WIDTH, 4, THREE.RGBAFormat, THREE.FloatType);
  }

  get size() {
    return new THREE.Vector4(this.system.ids.length, this.system.links.length, this.sky.ids.length, this.sky.links.length);
  }

  setNode(which: 0 | 1, i: number, x: number, y: number, z: number) {
    this.data.set([x, y, z], (which * 2 * GRAPH_WIDTH + i) * 4);
  }

  /** Eases every node and link toward its lit or unlit state, then uploads. */
  commit(which: 0 | 1, lit: ReadonlySet<string> | null, dt: number) {
    const g = which ? this.sky : this.system;
    g.ids.forEach((id, i) => {
      g.glow[i] = THREE.MathUtils.damp(g.glow[i], lit ? (lit.has(id) ? 1 : 0.06) : 0.4, 7, dt);
      this.data[(which * 2 * GRAPH_WIDTH + i) * 4 + 3] = g.glow[i];
    });
    g.links.forEach(([a, b], i) => {
      const on = lit ? Math.max(0, Math.min(g.glow[a], g.glow[b]) - 0.4) / 0.6 : 0.12;
      this.data.set([a, b, on, 0], ((which * 2 + 1) * GRAPH_WIDTH + i) * 4);
    });
    this.texture.needsUpdate = true;
  }
}
