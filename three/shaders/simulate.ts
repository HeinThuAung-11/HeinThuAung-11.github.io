import { blackhole } from "./blackhole";

export const fullscreenVertex = /* glsl */ `
in vec3 position;
out vec2 vUv;
void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

/** What the particles can be. The numbers are the ids used in GLSL. */
export const FORM = { hole: 0, city: 1, screen: 2, system: 3, sky: 4, stream: 5 } as const;
export type Form = (typeof FORM)[keyof typeof FORM];

/** Texels per row in the graph texture: at most this many nodes or links. */
export const GRAPH_WIDTH = 32;

/**
 * One step for every particle. Each is tied to its place in a form by a
 * spring; wind, the cursor and the scroll all work by pulling against it.
 * A change of form only moves the far end of the spring.
 */
export const simulateFragment = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2D;
layout(location = 0) out vec4 oPos;   // xyz, disturbance
layout(location = 1) out vec4 oVel;   // xyz, kind + progress from one form to the next
layout(location = 2) out vec4 oNrm;   // hole, city: normal, heat. Others: colour, brightness

uniform sampler2D tPos, tVel, tSeed, tArch, tArchN, tGraph, tShotA, tShotB;
uniform int uFrom, uTo;
uniform float uTime, uDt, uBend, uFall, uAssemble, uMorph, uScale, uCityScale, uDissolve, uStir;
uniform vec3 uCenter, uCityCenter, uDust;
uniform mat3 uRot, uCityRot;
uniform vec3 uRayO, uRayD, uWind;
uniform float uWindOn;
uniform float uShockAge;
uniform vec3 uScreen;                 // centre of the picture
uniform vec3 uScreenSize;             // width, height, which shot (0 or 1)
uniform vec4 uGraphSize;              // nodes and links of the system, then of the sky
uniform vec2 uGraphRadius;
uniform vec4 uStream;                 // centre x, y, half length, upright (0 or 1)
uniform float uStreamShift;

const float TAU = 6.2831853;

float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }

${blackhole}

// Divergence-free, so it swirls the dust without bunching it up.
vec3 flow(vec3 p, float t){
  vec3 a = vec3(sin(p.z * 1.7 + t) + cos(p.y * 1.3 - t * 0.7), sin(p.x * 1.5 - t * 0.8) + cos(p.z * 1.9 + t * 0.5), sin(p.y * 1.6 + t * 0.6) + cos(p.x * 1.4 - t));
  vec3 q = p * 2.3 + a * 0.6;
  return a + 0.6 * vec3(sin(q.z + t * 1.3) + cos(q.y), sin(q.x) + cos(q.z - t), sin(q.y - t * 1.1) + cos(q.x));
}

struct Place { vec3 goal; vec3 nrm; float w; float jump; };

Place hole(vec4 seed, float r1, float r2, float kind){
  vec2 q = seed.xy;
  float part = seed.z;
  if (kind < 0.5) q += 0.012 * vec2(sin(uTime * 0.5 + r1 * TAU), sin(uTime * 0.4 + r2 * TAU));
  vec3 m = shape(q, part, r1);
  float s = q.x > 1.6 ? -0.006 : 0.006;
  vec3 n = cross((shape(q + vec2(s, 0.0), part, r1) - m) / s, (shape(q + vec2(0.0, 0.006), part, r1) - m) / 0.006);
  n = length(n) > 1e-4 ? normalize(n) : normalize(vec3(m.x, 0.3, m.z) + 1e-4);
  vec3 g = uCenter + uRot * m * uScale;
  float w = heat(m, seed.xy, part);
  if (uDissolve > 0.0) {
    // The end: each grain slips its orbit in turn and drifts off as dust.
    float d = smoothstep(r1 * 0.55, r1 * 0.55 + 0.45, uDissolve);
    vec3 off = (g - uCenter) * (1.6 + 3.2 * r2) + vec3(0.0, 0.5 * r1, 0.0) + 0.55 * flow(g * 0.5 + r2 * 3.0, uTime * 0.08);
    g = uCenter * mix(1.0, 0.55, d) + mix(g - uCenter, off, d);
    g.z = mix(g.z, uCenter.z + (r2 - 0.5) * 3.0, d);
    w *= 1.0 - (0.45 + 0.5 * r1) * d;
  }
  return Place(g, normalize(uRot * n + 1e-5), w, 0.0);
}

Place city(vec4 arch, vec4 archN){
  return Place(uCityCenter + uCityRot * arch.xyz * uCityScale, normalize(uCityRot * normalize(archN.xyz) + 1e-5), 0.0, 0.0);
}

// A picture made of grains: each takes the colour of the pixel it stands on.
Place picture(vec2 uv, float r1){
  vec3 rgb = mix(textureLod(tShotA, uv, 0.0).rgb, textureLod(tShotB, uv, 0.0).rgb, uScreenSize.z);
  float light = dot(rgb, vec3(0.3, 0.6, 0.1));
  vec3 g = uScreen + vec3((uv - 0.5) * uScreenSize.xy, light * 0.05 - 0.05 + 0.004 * sin(uTime + r1 * 40.0));
  return Place(g, pow(rgb, vec3(2.2)) * 1.25 + 0.004, 1.0, 0.0);
}

// Nodes and links. Row 0 and 1 are the system map, 2 and 3 the constellation.
Place graph(int g, vec2 uv, float r1, float r2){
  vec2 size = g == 0 ? uGraphSize.xy : uGraphSize.zw;
  float R = g == 0 ? uGraphRadius.x : uGraphRadius.y;
  float share = g == 0 ? 0.36 : 0.52;
  vec3 tint = g == 0 ? vec3(0.62, 0.32, 1.0) : vec3(0.55, 0.68, 1.0);
  if (r1 < share) {
    int i = int(r1 / share * size.x);
    vec4 n = texelFetch(tGraph, ivec2(i, g * 2), 0);
    float z = uv.x * 2.0 - 1.0, a = uv.y * TAU, k = sqrt(1.0 - z * z);
    vec3 dir = vec3(cos(a) * k, sin(a) * k, z);
    float ring = step(0.62, r2);
    // A dense core and one tilted orbit.
    float turn = a + uTime * (0.5 + 0.3 * hash(float(i)));
    vec3 orbit = vec3(cos(turn), sin(turn) * 0.42, sin(turn) * 0.9);
    float lean = hash(float(i) + 3.0) * TAU;
    orbit.xy = mat2(cos(lean), sin(lean), -sin(lean), cos(lean)) * orbit.xy;
    vec3 p = mix(dir * R * 0.62 * pow(r2 / 0.62, 0.8), orbit * R * (1.75 + 0.05 * dir.x), ring);
    vec3 hue = g == 0 ? tint : (i < 5 ? vec3(0.16, 0.36, 1.0) : i < 10 ? vec3(0.80, 0.88, 1.0) : vec3(0.48, 0.22, 1.0));
    return Place(n.xyz + p * (0.85 + 0.35 * n.w), mix(hue, vec3(1.0), 0.35 * n.w * (1.0 - ring)), (0.16 + 1.15 * n.w) * mix(1.0, 0.65, ring), 0.0);
  }
  int e = int(uv.y * size.y);
  vec4 l = texelFetch(tGraph, ivec2(e, g * 2 + 1), 0);
  vec3 a = texelFetch(tGraph, ivec2(int(l.x + 0.5), g * 2), 0).xyz, b = texelFetch(tGraph, ivec2(int(l.y + 0.5), g * 2), 0).xyz;
  // Traffic: grains bunch into pulses as they travel along the link.
  float pace = (g == 0 ? 0.11 : 0.05) * (0.7 + 0.6 * step(0.5, r2)) * (1.0 + 1.2 * l.z);
  float t = fract(uv.x + uTime * pace);
  float before = fract(uv.x + (uTime - uDt * 1.5) * pace);
  float pulse = pow(0.5 + 0.5 * cos((t - uTime * 0.16 - hash(float(e))) * TAU * (g == 0 ? 2.0 : 1.0)), 5.0);
  vec3 side = normalize(cross(b - a, vec3(0.0, 0.0, 1.0)) + 1e-4);
  float w = (r2 - 0.5) * 2.0;
  vec3 p = mix(a, b, t) + side * (w * w * w * R * 0.32 + 0.03 * sin(t * 3.14159) * sin(uTime * 0.4 + float(e)));
  return Place(p, mix(tint * 0.7, vec3(0.9, 0.95, 1.0), pulse), ((g == 0 ? 0.16 : 0.07) + 0.85 * l.z) * (0.45 + 1.3 * pulse), step(t, before));
}

// Forty threads of light, running past like years.
Place stream(vec2 uv, float r1, float r2){
  float lane = floor(uv.y * 40.0) / 39.0 - 0.5;
  float along = fract(uv.x + uTime * 0.006 + uStreamShift);
  float was = fract(uv.x + (uTime - uDt) * 0.006 + uStreamShift);
  float x = along * 2.0 - 1.0, t = uTime * 0.22;
  float phase = x * 4.2 + uStreamShift * 9.0;
  float spread = 0.12 + 0.34 * pow(0.5 + 0.5 * sin(phase * 0.9 + 0.6), 2.0);
  float y = 0.20 * sin(phase + t) + 0.08 * sin(phase * 2.3 - t * 1.4) + lane * spread * (1.0 + 0.5 * sin(phase * 1.7 + lane * 5.0 + t));
  float z = 0.35 * sin(phase * 1.3 + lane * 4.0 + t);
  y += (r2 - 0.5) * 0.012 + (r1 > 0.93 ? (r2 - 0.5) * 0.5 : 0.0);
  vec3 p = vec3(x * uStream.z, y, z);
  if (uStream.w > 0.5) p = vec3(y * 0.4, -p.x, z * 0.4);
  float edge = smoothstep(0.5, 0.36, abs(lane));
  vec3 hue = mix(vec3(0.10, 0.24, 1.0), vec3(0.75, 0.84, 1.0), edge);
  hue = mix(hue, vec3(1.0, 0.50, 0.20), smoothstep(0.80, 1.0, 0.5 + 0.5 * sin(lane * 17.0 + 2.0)));
  return Place(vec3(uStream.xy, uCityCenter.z) + p, hue, 0.14 + 0.5 * edge * (0.4 + 0.6 * r2), step(0.5, abs(along - was)));
}

Place place(int f, vec4 seed, vec4 arch, vec4 archN, vec2 uv){
  float r1 = seed.w, r2 = archN.w;
  if (f == 0) return hole(seed, r1, r2, arch.w);
  if (f == 1) return city(arch, archN);
  if (f == 2) return picture(uv, r1);
  if (f == 5) return stream(uv, r1, r2);
  return graph(f - 3, uv, r1, r2);
}

void main(){
  ivec2 id = ivec2(gl_FragCoord.xy);
  vec4 P = texelFetch(tPos, id, 0);
  vec3 vel = texelFetch(tVel, id, 0).xyz;
  vec4 seed = texelFetch(tSeed, id, 0);
  vec4 arch = texelFetch(tArch, id, 0);
  vec4 archN = texelFetch(tArchN, id, 0);
  vec3 pos = P.xyz;
  float r1 = seed.w, r2 = archN.w, kind = arch.w;

  vec3 goal, nrm;
  float stiff, drag, lift = 0.0, warm = 0.0, mo = 0.0, jump = 0.0;

  if (kind > 1.5) {
    // Loose dust keeps a wide, slow orbit around whatever is being built.
    float a = r1 * TAU + uTime * (0.03 + 0.05 * r2);
    float y = (hash(r1 + 3.1) * 2.0 - 1.0);
    float R = 1.5 + 3.4 * hash(r2 + 7.7);
    goal = uDust + vec3(cos(a) * R, y * 2.3, sin(a) * R);
    nrm = normalize(goal - uDust);
    stiff = 0.9; drag = 1.3; lift = 0.35;
  } else {
    // An even scatter over the unit square, exact at any particle count.
    uint n = uint(id.y * textureSize(tPos, 0).x + id.x);
    vec2 uv = vec2(uvec2(n * 3242174889u, n * 2447445414u) >> 8u) / 16777216.0;

    // Particles leave for the next form at different moments.
    mo = smoothstep(r2 * 0.45, r2 * 0.45 + 0.55, uMorph);
    Place a, b;
    if (mo < 1.0) a = place(uFrom, seed, arch, archN, uv);
    if (mo > 0.0) b = place(uTo, seed, arch, archN, uv);
    if (mo <= 0.0) b = a;
    if (mo >= 1.0) a = b;
    goal = mix(a.goal, b.goal, mo);
    int now = mo < 0.5 ? uFrom : uTo;
    nrm = mo < 0.5 ? a.nrm : b.nrm;
    warm = mo < 0.5 ? a.w : b.w;
    jump = mo >= 1.0 ? b.jump : 0.0;

    // A weather front crosses the solid forms; where it passes, the skin lifts off.
    if (now < 2) {
      vec3 m = goal - (now == 0 ? uCenter : uCityCenter);
      float front = sin(dot(m, vec3(1.3, -0.9, 1.1)) * 1.7 - uTime * 0.42) * 0.6 + sin(dot(m, vec3(-0.8, 1.6, 0.7)) * 2.3 + uTime * 0.27) * 0.4;
      lift = smoothstep(0.52, 0.95, front) * smoothstep(0.62, 1.0, r1) * (kind < 0.5 ? 1.0 : 0.25) * 0.6 * (1.0 - uFall);
    }
    float burst = 4.0 * mo * (1.0 - mo);
    lift = max(lift, max(burst * 0.9, uStir * smoothstep(0.1, 0.9, r1)));
    stiff = mix(26.0, 58.0, r2) * (1.0 - 0.93 * lift) * uAssemble;
    drag = mix(6.4, 9.2, r2) * (1.0 - 0.62 * lift);
  }

  float idle = 1.0 - uAssemble;
  vec3 acc = (goal - pos) * stiff - vel * drag;
  acc += flow(pos * 0.85 + r1 * 0.25, uTime * 0.35) * (0.10 + 2.3 * lift + 1.4 * idle);
  acc += vec3(1.5, 0.75, 0.3) * lift * (kind > 1.5 ? 0.0 : 1.0) * (0.3 + r2);

  // The cursor is a rod of wind through the whole depth of the scene.
  vec3 rel = pos - uRayO;
  vec3 perp = rel - uRayD * dot(rel, uRayD);
  float d = length(perp);
  vec3 out1 = perp / max(d, 1e-3);
  float gust = uWindOn * exp(-d * d * 9.0);
  acc += out1 * gust * 34.0 * (0.5 + r2);
  acc += cross(uRayD, out1) * gust * 13.0;
  acc += uWind * gust * 26.0;

  // A press sends a shell outward from the same axis.
  float shell = d - uShockAge * 3.0;
  acc += (out1 + uRayD * (r1 - 0.5) * 0.8) * exp(-shell * shell * 26.0) * exp(-uShockAge * 1.9) * 120.0 * (0.35 + r2) * max(uWindOn, 0.0);

  vel += acc * uDt;
  float sp = length(vel);
  if (sp > 9.0) vel *= 9.0 / sp;
  pos += vel * uDt;
  // Reached the end of a link or the stream: start again, rather than fly back.
  if (jump > 0.5) { pos = goal; vel = vec3(0.0); }

  float off = kind > 1.5 ? 1.0 : clamp(length(goal - pos) * 2.2, 0.0, 1.0);
  oPos = vec4(pos, off);
  oVel = vec4(vel, kind + min(mo, 1.0) * 0.99);
  oNrm = vec4(nrm, warm);
}
`;
