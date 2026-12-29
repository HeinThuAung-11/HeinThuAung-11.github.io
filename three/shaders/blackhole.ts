/**
 * The hole, as a function from disc coordinates (radius, angle) to space, so
 * the GPU can keep it moving. Three poses share the same grains:
 *   resting  light from the far side of the disc is bent over the shadow
 *   open     uBend falls to 0 and the arch lies back down into a flat disc
 *   falling  uFall rises to 1 and the disc sinks into a throat along -y
 * `heat` is 0..1: how close to the edge, and so how hot, a grain is.
 */
export const blackhole = /* glsl */ `
const float INNER = 0.92, SPAN = 1.75, DEPTH = 4.3;

vec3 shape(vec2 q, float part, float r1){
  float open = 1.0 - uBend;
  if (part > 1.5) {                       // photon ring: always faces the camera
    float b = q.y + uTime * 0.5, R = 0.735 + 0.016 * (q.x - 0.5);
    float lie = open * 1.5708;
    vec3 ring = vec3(cos(b), sin(b) * cos(lie), -sin(b) * sin(lie)) * R;
    ring.y -= uFall * DEPTH * 1.04;
    return ring;
  }
  float r = q.x, t = clamp((r - INNER) / SPAN, 0.0, 1.0), deep = 1.0 - t;
  // Falling matter winds up: the deeper, the further round.
  float a = q.y + uTime * 0.62 * pow(r, -1.5) + 0.35 * sin(r * 3.0) + uFall * deep * deep * 2.6;
  vec3 p = vec3(cos(a) * r, (r1 - 0.5) * 0.050 * r + 0.018 * sin(a * 3.0 + r * 4.0), sin(a) * r);

  float back = smoothstep(0.05, -0.85, p.z / r) * uBend;
  if (part < 0.5) {
    float R = 0.80 + 0.34 * (r - INNER), h = sqrt(max(R * R - p.x * p.x * 0.86, 0.0));
    p.y = mix(p.y, h, back);
    p.z = mix(p.z, p.z * 0.35, back);
  } else {
    float R = 0.77 + 0.13 * (r - INNER), h = sqrt(max(R * R - p.x * p.x, 0.0));
    p.y = mix(p.y, -h, back);
    p.z = mix(p.z, p.z * 0.2, back);
  }

  // The throat: walls ribbed like the grooves of the disc they came from.
  float wall = mix(0.62, r, t * t) * (1.0 + 0.05 * sin(deep * 38.0 + a * 2.0) * deep + 0.10 * (r1 - 0.5));
  vec3 fallen = vec3(cos(a) * wall, -DEPTH * pow(deep, 1.25), sin(a) * wall);
  return mix(p, fallen, uFall);
}

float heat(vec3 p, vec2 q, float part){
  // Matter coming toward us is brighter: that side of the disc wins.
  float beam = mix(0.62 + 0.38 * smoothstep(1.5, -1.5, p.x), 0.94, 1.0 - uBend);
  if (part > 1.5) return beam;
  return (1.0 - smoothstep(0.90, 2.45, q.x)) * beam;
}
`;
