import * as THREE from "three";
import type { Tier } from "@/hooks/useWebGL";
import { matter } from "@/lib/matter";
import { featured } from "@/data/projects";
import { technologies } from "@/data/technologies";
import { FORM, fullscreenVertex, simulateFragment, type Form } from "../shaders/simulate";
import { compositeFragment, particleFragment, particleVertex, shadowFragment, shadowVertex } from "../shaders/render";
import { createForms, looseCount } from "./forms";
import { Graphs } from "./graphs";

type TierSpec = {
  /** Particles = side squared. */
  side: number;
  shadow: number;
  /** Render resolution cap, device pixels per CSS pixel. */
  dpr: number;
  /** Grain size in CSS pixels at the focal distance. */
  grain: number;
};

const TIERS: Record<Tier, TierSpec> = {
  high: { side: 720, shadow: 1024, dpr: 1.75, grain: 1.22 },
  medium: { side: 448, shadow: 768, dpr: 1.25, grain: 1.65 },
  low: { side: 320, shadow: 512, dpr: 1.75, grain: 1.05 },
};

const FOCUS = 6.4;
/** Resting lens, and the wide one for the fall. */
const LENS = 32, WIDE = 72;
/** How far down the throat the camera ends up. */
const LANDING = -7.2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const { lerp, damp } = THREE.MathUtils;

function dataTexture(data: Float32Array, side: number) {
  const t = new THREE.DataTexture(data, side, side, THREE.RGBAFormat, THREE.FloatType);
  t.needsUpdate = true;
  return t;
}

/**
 * Owns every GPU resource behind the page. Each frame: step the simulation,
 * render the particles from the key lamp for shadows, render them again from
 * the camera into a half-float target, then resolve that onto the canvas.
 */
export class MatterWorld {
  readonly group = new THREE.Group();

  private readonly spec: TierSpec;
  private readonly count: number;
  private readonly loose: number;
  private readonly textures: THREE.Texture[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.RawShaderMaterial[] = [];
  private readonly targets: THREE.WebGLRenderTarget[] = [];

  private simRead: THREE.WebGLRenderTarget;
  private simWrite: THREE.WebGLRenderTarget;
  private readonly shadowMap: THREE.WebGLRenderTarget;
  private readonly picture: THREE.WebGLRenderTarget;

  private readonly simScene = new THREE.Scene();
  private readonly shadowScene = new THREE.Scene();
  private readonly pictureScene = new THREE.Scene();
  private readonly noCamera = new THREE.Camera();
  private readonly lamp = new THREE.OrthographicCamera(-2.3, 2.3, 2.3, -2.3, 0.5, 9);

  private readonly sim: THREE.RawShaderMaterial;
  private readonly composite: THREE.RawShaderMaterial;
  private readonly bound: THREE.BufferGeometry;
  private seeded = false;

  private width = 1;
  private height = 1;
  private aspect = 1;
  private pixelRatio = 1;
  private scale = 1;
  private slow = 0;
  private fast = 0;

  private time = 0;
  private turn = 0;
  private scroll = 0;
  private dim = 0;
  /** Change of form: driven by scroll inside the hero, by time everywhere else. */
  private from: Form = FORM.hole;
  private to: Form = FORM.city;
  private morph = 0;
  private byScroll = true;
  private flat = 0;
  private shot = 0;
  private stir = 0;
  private view = matter.view;
  private dissolve = 0;
  private stream = 0;
  private readonly graphs = new Graphs();
  private asked = false;
  private pointerOn = 0;
  private tiltX = 0;
  private tiltY = 0;
  private lastPointer = new THREE.Vector2();
  private readonly wind = new THREE.Vector3();

  private readonly u = {
    tPos: { value: null as THREE.Texture | null },
    tVel: { value: null as THREE.Texture | null },
    tNrm: { value: null as THREE.Texture | null },
    tSeed: { value: null as THREE.Texture | null },
    tShadow: { value: null as THREE.Texture | null },
    uSide: { value: 1 },
    uTime: { value: 0 }, uLight: { value: 0 }, uFrom: { value: 0 }, uTo: { value: 1 },
    uLightMatrix: { value: new THREE.Matrix4() },
    uView: { value: new THREE.Matrix4() }, uProj: { value: new THREE.Matrix4() },
    uCam: { value: new THREE.Vector3() },
    uKeyDir: { value: new THREE.Vector3(-0.52, 0.70, 0.62).normalize() },
    uPx: { value: 1 }, uSize: { value: 1 }, uMaxSize: { value: 40 }, uFocus: { value: FOCUS },
    uFlag: { value: new THREE.Vector4() }, uFlagOn: { value: 0 }, uBaseY: { value: 0 },
    uFall: { value: 0 }, uShadowOn: { value: 1 }, uScreenGrain: { value: 0.01 },
  };

  private readonly euler = new THREE.Euler();
  private readonly m4 = new THREE.Matrix4();
  private readonly v = new THREE.Vector3();
  private readonly stage = new THREE.Vector3();

  constructor(tier: Tier) {
    const spec = (this.spec = TIERS[tier]);
    this.count = spec.side * spec.side;
    this.loose = looseCount(spec.side);
    const forms = createForms(spec.side);
    const [seed, arch, archN] = [forms.seed, forms.arch, forms.archNormal].map((d) => this.keep(dataTexture(d, spec.side)));
    this.u.tSeed.value = seed;
    this.keep(this.graphs.texture);
    const blank = this.keep(new THREE.DataTexture(new Uint8Array([8, 9, 14, 255]), 1, 1));
    blank.needsUpdate = true;
    this.u.uSide.value = spec.side;

    const makeSim = () => {
      const t = new THREE.WebGLRenderTarget(spec.side, spec.side, {
        count: 3, type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: false,
        minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
      });
      this.targets.push(t);
      return t;
    };
    this.simRead = makeSim();
    this.simWrite = makeSim();

    this.shadowMap = new THREE.WebGLRenderTarget(spec.shadow, spec.shadow, {
      minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
      depthTexture: new THREE.DepthTexture(spec.shadow, spec.shadow, THREE.UnsignedIntType),
    });
    this.u.tShadow.value = this.shadowMap.depthTexture;
    this.picture = new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType, generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
    });
    this.targets.push(this.shadowMap, this.picture);

    // --- Geometry: indices only, every attribute lives in the simulation ------
    const triangle = this.geometry(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 0, 3);
    const indices = new Uint8Array(this.count * 3);
    this.bound = this.geometry(indices, this.loose, this.count - this.loose);
    const drift = this.geometry(indices, 0, this.loose);

    // --- Simulation ----------------------------------------------------------
    this.sim = this.material({
      vertexShader: fullscreenVertex, fragmentShader: simulateFragment,
      uniforms: {
        tPos: { value: null }, tVel: { value: null }, tSeed: this.u.tSeed, tArch: { value: arch }, tArchN: { value: archN },
        uTime: this.u.uTime, uDt: { value: 0 }, uBend: { value: 1 }, uFall: this.u.uFall, uAssemble: { value: 0 }, uMorph: { value: 0 },
        uScale: { value: 1 }, uCityScale: { value: 1 }, uCenter: { value: new THREE.Vector3() }, uCityCenter: { value: new THREE.Vector3() }, uDust: { value: new THREE.Vector3() },
        uRot: { value: new THREE.Matrix3() }, uCityRot: { value: new THREE.Matrix3() },
        uRayO: { value: new THREE.Vector3() }, uRayD: { value: new THREE.Vector3(0, 0, -1) },
        uWind: { value: this.wind }, uWindOn: { value: 0 }, uShockAge: { value: 99 },
        uFrom: this.u.uFrom, uTo: this.u.uTo, uDissolve: { value: 0 }, uStir: { value: 0 },
        tGraph: { value: this.graphs.texture }, uGraphSize: { value: this.graphs.size }, uGraphRadius: { value: new THREE.Vector2(0.075, 0.085) },
        tShotA: { value: blank }, tShotB: { value: blank }, uScreen: { value: new THREE.Vector3() }, uScreenSize: { value: new THREE.Vector3(1, 1, 0) },
        uStream: { value: new THREE.Vector4() }, uStreamShift: { value: 0 },
      },
      depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    });
    this.simScene.add(this.still(new THREE.Mesh(triangle, this.sim)));

    // --- Shadow --------------------------------------------------------------
    this.shadowScene.add(this.still(new THREE.Points(this.bound, this.material({
      vertexShader: shadowVertex, fragmentShader: shadowFragment, uniforms: this.u, blending: THREE.NoBlending,
    }))));

    // --- Picture -------------------------------------------------------------
    this.pictureScene.add(this.still(new THREE.Points(this.bound, this.material({
      vertexShader: particleVertex, fragmentShader: particleFragment, uniforms: this.u, blending: THREE.NoBlending,
    }))));
    const dust = this.still(new THREE.Points(drift, this.material({
      vertexShader: particleVertex, fragmentShader: particleFragment, uniforms: this.u, defines: { LOOSE: 1 },
      transparent: true, depthWrite: false, blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    })));
    dust.renderOrder = 1;
    this.pictureScene.add(dust);

    // --- Resolve -------------------------------------------------------------
    this.composite = this.material({
      vertexShader: fullscreenVertex, fragmentShader: compositeFragment,
      uniforms: {
        tColor: { value: this.picture.texture }, uTime: this.u.uTime, uLight: this.u.uLight,
        uAspect: { value: 1 }, uCenterNdc: { value: new THREE.Vector2() },
      },
      depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    });
    this.group.add(this.still(new THREE.Mesh(triangle, this.composite)));

    this.lamp.position.copy(this.u.uKeyDir.value).multiplyScalar(4.5);
    this.lamp.lookAt(0, 0, 0);
  }

  private keep<T extends THREE.Texture>(t: T) { this.textures.push(t); return t; }
  private still<T extends THREE.Object3D>(o: T) { o.frustumCulled = false; return o; }
  private geometry(position: Float32Array | Uint8Array, start: number, count: number) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setDrawRange(start, count);
    this.geometries.push(g);
    return g;
  }
  private material(p: THREE.ShaderMaterialParameters) {
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, ...p });
    this.materials.push(m);
    return m;
  }

  /** Particles start as a wide, still cloud, so the first motion is gathering. */
  private seedCloud(gl: THREE.WebGLRenderer) {
    const { side } = this.spec;
    const cloud = new Float32Array(this.count * 4);
    for (let i = 0; i < this.count; i++) {
      const a = Math.random() * Math.PI * 2, y = Math.random() * 2 - 1, r = 0.5 + 2.7 * Math.cbrt(Math.random());
      const s = Math.sqrt(1 - y * y);
      cloud.set([Math.cos(a) * s * r + 1.5, y * r * 0.7, Math.sin(a) * s * r, 1], i * 4);
    }
    const texture = dataTexture(cloud, side);
    const copy = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: fullscreenVertex,
      fragmentShader: `precision highp float; precision highp sampler2D; uniform sampler2D t;
        layout(location=0) out vec4 a; layout(location=1) out vec4 b; layout(location=2) out vec4 c;
        void main(){ a = texelFetch(t, ivec2(gl_FragCoord.xy), 0); b = vec4(0.0); c = vec4(0.0,1.0,0.0,1.0); }`,
      uniforms: { t: { value: texture } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    });
    const mesh = this.simScene.children[0] as THREE.Mesh;
    mesh.material = copy;
    gl.setRenderTarget(this.simRead);
    gl.render(this.simScene, this.noCamera);
    mesh.material = this.sim;
    copy.dispose();
    texture.dispose();
    this.seeded = true;
  }

  resize(width: number, height: number, dpr: number) {
    this.width = width;
    this.height = height;
    this.aspect = width / height;
    this.pixelRatio = Math.min(dpr, this.spec.dpr);
    this.applyResolution();
  }

  setHeadline(box: DOMRect) {
    this.u.uFlag.value.set(
      (box.left + box.width / 2) / this.width, 1 - (box.top + box.height / 2) / this.height,
      box.width / 2 / this.width, box.height / 2 / this.height,
    );
  }

  private get ratio() { return this.pixelRatio * Math.max(this.scale, 0.65); }

  private applyResolution() {
    this.picture.setSize(Math.max(2, Math.round(this.width * this.ratio)), Math.max(2, Math.round(this.height * this.ratio)));
    // Particles are stored in random order, so any prefix is a fair sample.
    this.bound.setDrawRange(this.loose, Math.floor((this.count - this.loose) * Math.min(1, this.scale * 1.1)));
  }

  /** The pictures the particles copy. Fetched when the hero is nearly over. */
  private askForShots() {
    if (this.asked) return;
    this.asked = true;
    const grain = featured[0]?.grain;
    if (!grain) return;
    const loader = new THREE.TextureLoader();
    for (const [slot, url] of [["tShotA", grain.web], ["tShotB", grain.android]] as const) {
      loader.load(url, (t) => {
        t.generateMipmaps = false;
        t.minFilter = THREE.LinearFilter;
        this.sim.uniforms[slot].value = this.keep(t);
      });
    }
  }

  /** What the current section wants the particles to be. */
  private get wanted(): Form {
    switch (matter.scene) {
      case "projects": return matter.view === "system" ? FORM.system : FORM.screen;
      case "expertise": return FORM.sky;
      case "experience": return FORM.stream;
      case "contact": return FORM.hole;
      case "about": return FORM.city;
      default: return this.scroll < 0.67 ? FORM.hole : FORM.city;
    }
  }

  private changeForm(build: number, dt: number) {
    const hero = matter.scene === "home" || matter.scene === "about";
    if (this.byScroll && hero) {
      this.morph = build;
      return;
    }
    if (this.byScroll) {
      // Leaving the hero: start from whichever form it had reached.
      this.byScroll = false;
      this.to = build < 0.5 ? FORM.hole : FORM.city;
      this.morph = 1;
    }
    if (this.wanted !== this.to) {
      this.from = this.to;
      this.to = this.wanted;
      this.morph = 0;
    }
    this.morph = Math.min(1, this.morph + dt / 1.25);
    if (hero && this.morph >= 1) {
      this.byScroll = true;
      this.from = FORM.hole;
      this.to = FORM.city;
      this.morph = build;
    }
  }

  /** Trades resolution and particle count for frame rate. */
  private adapt(dt: number) {
    if (this.time < 1.5) return;
    if (dt > 1 / 45) { this.slow++; this.fast = 0; }
    else { this.fast++; this.slow = Math.max(0, this.slow - 0.25); }
    if (this.slow > 24 && this.scale > 0.35) {
      this.scale = Math.max(0.35, this.scale * 0.84); this.slow = 0; this.applyResolution();
    } else if (this.fast > 600 && this.scale < 1 && dt < 1 / 57) {
      this.scale = Math.min(1, this.scale * 1.08); this.fast = 0; this.applyResolution();
    }
  }

  update(gl: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, rawDt: number) {
    if (!this.seeded) this.seedCloud(gl);
    this.adapt(rawDt);
    matter.quality = this.scale;
    const dt = Math.min(rawDt, 1 / 30);
    this.time += dt;
    this.u.uTime.value = this.time;
    this.scroll = damp(this.scroll, matter.progress.home, 7, dt);
    this.pointerOn = damp(this.pointerOn, matter.pointerOn, 6, dt);
    const s = this.scroll;
    const portrait = this.aspect < 0.9;
    const sim = this.sim.uniforms;

    const scene = matter.scene;
    const past = scene !== "home" && scene !== "about";
    if (s > 0.45) this.askForShots();

    // --- Beats: rise over the disc, let it sink, fall through, build ----------
    const rise = smooth(0.02, 0.27, s);
    const sink = smooth(0.19, 0.46, s);
    const dive = smooth(0.17, 0.66, s);
    const build = smooth(0.50, 0.84, s);
    const lens = lerp(LENS, WIDE, smooth(0.32, 0.50, s) * (1 - smooth(0.54, 0.78, s)));

    const restX = portrait ? 0 : lerp(0.5, 1.28, clamp01((this.aspect - 1) / 0.75)) + 0.36;
    const restY = portrait ? 0.88 : 0.14;
    const center = sim.uCenter.value as THREE.Vector3;
    center.set(lerp(restX, 0, rise), lerp(restY, 0, rise), 0);
    const ending = scene === "contact";
    const eyeZ = lerp(lerp(FOCUS, 5.2, rise), LANDING, dive);
    const city = sim.uCityCenter.value as THREE.Vector3;
    city.set(portrait ? 0 : 1.42, (portrait ? -1.2 : -0.12) + matter.progress.about * (portrait ? 0.2 : 0.5), LANDING - FOCUS);
    const stage = this.stage.copy(center).lerp(city, build);
    if (past) stage.set(0, 0, LANDING - FOCUS);
    this.changeForm(build, dt);

    const size = (portrait ? lerp(0.47, 0.58, clamp01((this.aspect - 0.56) / 0.16)) : 0.92) * 0.82;
    sim.uScale.value = lerp(size, portrait ? 0.78 : 1.2, rise);
    sim.uCityScale.value = portrait ? 0.56 : 0.94;
    sim.uBend.value = ending ? 1 : 1 - smooth(0.03, 0.24, s);
    this.u.uFall.value = ending ? 0 : sink;
    if (ending) {
      center.set(portrait ? 0 : lerp(0.5, 1.2, clamp01((this.aspect - 1) / 0.75)), portrait ? 0.98 : 0.42, LANDING - FOCUS);
      sim.uScale.value = size * (portrait ? 0.92 : 1.1);
    }
    this.dissolve = damp(this.dissolve, ending ? smooth(0.30, 1, matter.progress.contact) : 0, 5, dt);
    sim.uDissolve.value = this.dissolve;
    sim.uMorph.value = this.morph;
    this.u.uFrom.value = this.from;
    this.u.uTo.value = this.to;
    const cityOn = this.from === FORM.city || this.to === FORM.city;
    this.u.uShadowOn.value = cityOn ? 1 : 0;
    this.placeForms(portrait, dt);
    sim.uAssemble.value = matter.assemble;
    // The city steps back while there is a page to read in front of it.
    const calm = scene === "about" ? smooth(portrait ? 0.2 : 0.32, portrait ? 0.34 : 0.5, matter.progress.about) * (portrait ? 0.9 : 0.86) : scene === "experience" ? (!portrait && this.width < 1024 ? 0.72 : 0.25) : 0;
    this.dim = damp(this.dim, calm, 4, dt);
    this.u.uLight.value = matter.light * (1 - this.dim) * (1 - 0.6 * this.dissolve);
    this.u.uFlagOn.value = (1 - smooth(0.02, 0.1, s)) * smooth(0.6, 1, matter.assemble);
    this.u.uBaseY.value = city.y;

    // --- Pointer -------------------------------------------------------------
    this.tiltX = damp(this.tiltX, matter.pointerY * this.pointerOn, 2.4, dt);
    this.tiltY = damp(this.tiltY, matter.pointerX * this.pointerOn, 2.4, dt);

    // --- Camera --------------------------------------------------------------
    if (Math.abs(camera.fov - lens) > 0.01) {
      camera.fov = lens;
      camera.updateProjectionMatrix();
    }
    // Held still while the particles have to line up with the page.
    this.flat = damp(this.flat, scene === "projects" ? 1 : 0, 4, dt);
    const loose = 1 - this.flat;
    camera.position.set(this.tiltY * 0.24 * loose, this.tiltX * 0.16 * loose, eyeZ);
    camera.lookAt(this.tiltY * 0.05 * loose, 0, eyeZ - FOCUS);
    (sim.uDust.value as THREE.Vector3).set(stage.x * 0.7, stage.y * 0.7, eyeZ - FOCUS);
    camera.updateMatrixWorld();
    this.u.uCam.value.copy(camera.position);
    this.u.uView.value.copy(camera.matrixWorldInverse);
    this.u.uProj.value.copy(camera.projectionMatrix);
    this.u.uFocus.value = FOCUS;
    const px = (this.height * this.ratio) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    this.u.uPx.value = px;
    // Phone-sized particle counts need larger grains on a tablet-sized canvas.
    const spread = this.spec.side < 400 ? THREE.MathUtils.clamp(Math.sqrt((this.width * this.height) / 340000), 1, 1.7) : 1;
    this.u.uSize.value = (this.spec.grain * spread * FOCUS * 2 * Math.tan(THREE.MathUtils.degToRad(LENS / 2))) / this.height
      / Math.sqrt(Math.min(1, this.scale * 1.1));
    this.u.uMaxSize.value = 26 * this.ratio;

    // --- Attitude of the two forms -------------------------------------------
    this.turn += dt * 0.06;
    // Portrait frames the hole above eye level, which would show the disc edge-on.
    const pitch = ending ? 0.20 : portrait ? 0.39 : 0.13;
    const up = ending ? 0 : rise;
    const sway = 1 - up * 0.75;
    this.euler.set(lerp(pitch, Math.PI / 2, up) - this.tiltX * 0.35 * sway, this.tiltY * 0.16 * sway, (ending ? -0.22 : 0.26) * (1 - up));
    (sim.uRot.value as THREE.Matrix3).setFromMatrix4(this.m4.makeRotationFromEuler(this.euler));
    // One slow turn of the block as the section is read.
    this.euler.set(0.44 - this.tiltX * 0.12, 0.62 + this.turn + matter.progress.about * 0.9 + this.tiltY * 0.22, 0);
    (sim.uCityRot.value as THREE.Matrix3).setFromMatrix4(this.m4.makeRotationFromEuler(this.euler));

    // --- Cursor as wind ------------------------------------------------------
    this.placeLabels(camera);
    this.v.set(matter.pointerX, matter.pointerY, 0.5).unproject(camera).sub(camera.position).normalize();
    (sim.uRayO.value as THREE.Vector3).copy(camera.position);
    (sim.uRayD.value as THREE.Vector3).copy(this.v);
    const reach = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * FOCUS;
    const vx = ((matter.pointerX - this.lastPointer.x) * reach * this.aspect) / dt;
    const vy = ((matter.pointerY - this.lastPointer.y) * reach) / dt;
    this.lastPointer.set(matter.pointerX, matter.pointerY);
    this.wind.set(damp(this.wind.x, THREE.MathUtils.clamp(vx, -6, 6), 9, dt), damp(this.wind.y, THREE.MathUtils.clamp(vy, -6, 6), 9, dt), 0);
    sim.uWindOn.value = this.pointerOn * matter.assemble * (scene === "projects" ? 0.25 : scene === "expertise" ? 0.3 : 1);
    sim.uShockAge.value += dt;
    if (matter.press) { matter.press = false; sim.uShockAge.value = 0; }

    // --- 1. Step -------------------------------------------------------------
    sim.uDt.value = dt;
    sim.tPos.value = this.simRead.textures[0];
    sim.tVel.value = this.simRead.textures[1];
    gl.setRenderTarget(this.simWrite);
    gl.render(this.simScene, this.noCamera);
    [this.simRead, this.simWrite] = [this.simWrite, this.simRead];
    this.u.tPos.value = this.simRead.textures[0];
    this.u.tVel.value = this.simRead.textures[1];
    this.u.tNrm.value = this.simRead.textures[2];

    // --- 2. Shadows ----------------------------------------------------------
    this.lamp.position.copy(this.u.uKeyDir.value).multiplyScalar(4.5).add(stage);
    this.lamp.updateMatrixWorld();
    this.u.uLightMatrix.value.multiplyMatrices(this.lamp.projectionMatrix, this.lamp.matrixWorldInverse);
    if (cityOn) {
      gl.setRenderTarget(this.shadowMap);
      gl.clear();
      gl.render(this.shadowScene, this.noCamera);
    }

    // --- 3. Picture ----------------------------------------------------------
    gl.setRenderTarget(this.picture);
    gl.clear();
    gl.render(this.pictureScene, this.noCamera);
    gl.setRenderTarget(null);

    // Haze gathers behind the hole, then behind the city; dead ahead in between.
    this.v.copy(ending || s < 0.5 ? center : past ? stage : city).project(camera);
    const centred = ending ? 0 : rise * (1 - smooth(0.6, 0.9, s));
    this.composite.uniforms.uCenterNdc.value.set(this.v.x, this.v.y).multiplyScalar(1 - centred);
    this.composite.uniforms.uAspect.value = this.aspect;
  }

  /** Fits the picture, the graphs and the stream to the page as it is laid out right now. */
  private placeForms(portrait: boolean, dt: number) {
    const sim = this.sim.uniforms;
    const z = LANDING - FOCUS;
    const unit = (2 * Math.tan(THREE.MathUtils.degToRad(LENS / 2)) * FOCUS) / this.height;
    const toX = (px: number) => (px - this.width / 2) * unit;
    const toY = (px: number) => (this.height / 2 - px) * unit;
    const { x, y, width, height } = matter.frame;

    if (matter.view !== this.view) {
      this.view = matter.view;
      this.stir = 1;
    }
    this.stir = Math.max(0, this.stir - dt / 0.55);
    sim.uStir.value = this.stir * 0.8;
    if (matter.scene === "projects" && width > 0) {
      this.shot = damp(this.shot, matter.view === "android" ? 1 : 0, 9, dt);
      (sim.uScreen.value as THREE.Vector3).set(toX(x + width / 2), toY(y + height / 2), z);
      (sim.uScreenSize.value as THREE.Vector3).set(width * unit, height * unit, this.shot);
      this.u.uScreenGrain.value = Math.sqrt((width * height) / (this.count * Math.min(1, this.scale * 1.1))) * unit * 1.75;
      featured[0]?.system?.nodes.forEach((n, i) => {
        const at = portrait ? n.atTall : n.at;
        this.graphs.setNode(0, i, toX(x + at[0] * width), toY(y + at[1] * height), z);
      });
      sim.uGraphRadius.value.x = portrait ? 0.045 : 0.075;
      this.graphs.commit(0, matter.view === "system" ? matter.lit : null, dt);
    }

    if (matter.scene === "expertise") {
      // The constellation leans with the scroll and the pointer, around its own middle.
      const yaw = (matter.progress.expertise - 0.5) * 0.7 + this.tiltY * 0.16 + Math.sin(this.time * 0.13) * 0.06;
      const pitch = -this.tiltX * 0.12 + Math.sin(this.time * 0.17) * 0.04;
      const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
      const fit = portrait ? Math.min(1, (this.aspect * 1.835) / 0.86) : Math.min(1, this.aspect / 1.6);
      technologies.forEach((t, i) => {
        const px = portrait ? t.atTall[0] : t.at[0];
        const py = portrait ? t.atTall[1] * 0.92 - 0.42 : t.at[1];
        const cx = portrait ? 0 : 0.8, shift = portrait ? 0 : 0.32;
        const lx = (px - cx) * fit, lz = t.at[2] * (portrait ? 0.5 : 1);
        const rx = lx * cy + lz * sy, rz = lz * cy - lx * sy;
        this.graphs.setNode(1, i, (cx + shift) * fit + rx, py * cp - rz * sp, z + rz * cp + py * sp);
      });
      this.graphs.commit(1, matter.lit, dt);
      sim.uGraphRadius.value.y = portrait ? 0.05 : 0.085;
    }

    this.stream = damp(this.stream, matter.progress.experience, 6, dt);
    sim.uStreamShift.value = -this.stream * 0.55;
    if (portrait) sim.uStream.value.set(-this.aspect * 1.835 * 0.88, 0, 2.6, 1);
    else sim.uStream.value.set(0, 0.18, Math.max(3.6, this.aspect * 1.835 * 1.25), 0);
  }

  /** Tells the page where each technology sits on screen. */
  private placeLabels(camera: THREE.PerspectiveCamera) {
    if (matter.scene !== "expertise" || !matter.place) return;
    const data = this.graphs.texture.image.data as Float32Array;
    const row = this.graphs.texture.image.width * 2 * 4;
    technologies.forEach((_, i) => {
      this.v.fromArray(data, row + i * 4);
      const near = this.v.z - (LANDING - FOCUS);
      this.v.project(camera);
      matter.place?.(i, (this.v.x * 0.5 + 0.5) * this.width, (0.5 - this.v.y * 0.5) * this.height, near);
    });
  }

  dispose() {
    for (const list of [this.textures, this.geometries, this.materials, this.targets]) for (const item of list) item.dispose();
  }
}
