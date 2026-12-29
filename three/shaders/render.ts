const fetchParticle = /* glsl */ `
uniform highp sampler2D tPos, tVel, tNrm, tSeed;
uniform int uSide;
`;

/** Particles as seen by the key lamp. Real shadows are what make dust look solid. */
export const shadowVertex = /* glsl */ `
precision highp float;
${fetchParticle}
uniform mat4 uLightMatrix;
void main(){
  ivec2 id = ivec2(gl_VertexID % uSide, gl_VertexID / uSide);
  gl_Position = uLightMatrix * vec4(texelFetch(tPos, id, 0).xyz, 1.0);
  gl_PointSize = 1.6;
}
`;
export const shadowFragment = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 o;
void main(){ o = vec4(1.0); }
`;

/** Everything is lit per particle, in the vertex stage: a few pixels each. */
export const particleVertex = /* glsl */ `
precision highp float;
${fetchParticle}
uniform highp sampler2D tShadow;
uniform mat4 uView, uProj, uLightMatrix;
uniform vec3 uCam, uKeyDir;
uniform float uLight, uTime, uPx, uSize, uMaxSize, uFocus;
uniform vec4 uFlag;
uniform float uFlagOn, uBaseY, uFall, uShadowOn, uScreenGrain;
uniform int uFrom, uTo;
out vec3 vColor;
out float vAlpha;
out float vSoft;

float shadow(vec3 p){
  vec4 c = uLightMatrix * vec4(p, 1.0);
  vec3 s = c.xyz * 0.5 + 0.5;
  float lit = 0.0;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 2.4 + p.x * 40.0;
    vec2 o = vec2(cos(a), sin(a)) * sqrt(float(i) + 0.5) * 0.0021;
    lit += step(s.z - 0.011, textureLod(tShadow, s.xy + o, 0.0).r);
  }
  return lit / 6.0;
}

void main(){
  ivec2 id = ivec2(gl_VertexID % uSide, gl_VertexID / uSide);
  vec4 P = texelFetch(tPos, id, 0);
  vec4 V = texelFetch(tVel, id, 0);
  vec4 Nn = texelFetch(tNrm, id, 0);
  float r = texelFetch(tSeed, id, 0).w;
  float r2 = fract(r * 91.7);
  float kind = floor(V.w), mo = fract(V.w) / 0.99, off = P.w;
  int form = mo < 0.5 ? uFrom : uTo;
  // 0..1: how far this grain has left the hole for something else.
  float away = uFrom == 0 ? mo : uTo == 0 ? 1.0 - mo : 1.0;

  vec3 p = P.xyz;
  vec3 v = normalize(uCam - p);
  vec3 n = form < 2 ? Nn.xyz : vec3(0.0, 0.0, 1.0);
  n = dot(n, v) < 0.0 ? -n : n;
  float ndv = clamp(dot(n, v), 0.0, 1.0);

  float lit = uShadowOn > 0.5 ? shadow(p) : 1.0;
  float key = clamp(dot(n, uKeyDir), 0.0, 1.0);
  float wallL = pow(clamp(dot(n, normalize(vec3(0.92, 0.05, 0.10))) * 0.75 + 0.25, 0.0, 1.0), 2.0);
  float under = pow(clamp(dot(n, normalize(vec3(-0.25, -0.90, 0.10))) * 0.7 + 0.3, 0.0, 1.0), 2.0);

  vec3 silver = vec3(0.80, 0.87, 1.0);
  vec3 c = silver * 0.030;
  c += silver * (0.16 * key + 0.62 * pow(key, 3.0)) * mix(0.05, 1.0, lit);
  c += vec3(0.035, 0.15, 1.0) * wallL * mix(0.55, 1.0, lit) * 0.62;
  c += vec3(0.30, 0.10, 1.0) * under * 0.10;

  // Mica: each grain is a mirror with its own tilt, so a few always flash.
  vec3 tilt = vec3(fract(r * 17.3), fract(r * 37.9), fract(r * 71.1)) - 0.5;
  vec3 g = normalize(n + tilt * 0.75 + 0.10 * sin(uTime * 0.7 + r * 40.0 + vec3(0.0, 2.0, 4.0)));
  float flash = pow(clamp(dot(g, normalize(uKeyDir + v)), 0.0, 1.0), 90.0) * step(0.55, r2);
  c += vec3(1.0, 0.98, 0.95) * flash * mix(0.15, 1.0, lit) * 3.2;
  c += silver * pow(1.0 - ndv, 3.0) * 0.16;

  // Most grains are quiet and a few are bright; tone comes from the mix.
  if (kind < 0.5) c *= mix(0.42, 1.55, r2 * r2);

  // Threads are drawn brighter than skin.
  if (kind > 0.5 && kind < 1.5) c = c * 1.5 + silver * 0.055 * mix(0.3, 1.0, lit);

  // Streets are dark, towers climb into the light.
  if (form == 1) c *= mix(0.35, 1.7, smoothstep(-1.1, 1.0, p.y - uBaseY));

  // The hole lights itself. Colour is heat alone: blue, silver, ember, white.
  if (form == 0 && kind < 1.5) {
    // In the throat the wall cools quickly away from the edge, so colour stays in view.
    float h = mix(Nn.w, 0.10 + 0.86 * pow(Nn.w, 1.7), uFall);
    vec3 glow = mix(vec3(0.05, 0.11, 0.55), vec3(0.42, 0.48, 0.72), smoothstep(0.05, 0.38, h));
    glow = mix(glow, vec3(1.0, 0.52, 0.20), smoothstep(0.36, 0.66, h));
    glow = mix(glow, vec3(1.0, 0.86, 0.70) * 1.5, smoothstep(0.68, 0.95, h));
    c = glow * mix(0.22, 1.25, r2 * r2) * (0.35 + 0.95 * h) * (1.0 + 0.55 * uFall);
  }
  // Pictures, graphs and streams carry their own colour.
  if (form == 2 && kind < 1.5) c = Nn.xyz * Nn.w;
  if (form > 2 && kind < 1.5) c = Nn.xyz * Nn.w * mix(0.35, 1.35, r2 * r2);

  // Grains in flight pick up charge.
  float speed = clamp(length(V.xyz) * 0.38, 0.0, 1.0);
  c = mix(c, vec3(0.10, 0.26, 1.0) * 1.25 + silver * 0.12, speed * 0.75 * off * (1.0 - 0.8 * uFall * (1.0 - away)) * (form == 2 ? 0.45 : form > 2 ? 0.25 : 1.0));

  vec4 mv = uView * vec4(p, 1.0);
  float z = -mv.z;
  gl_Position = uProj * mv;
  float size = uSize * (0.62 + 0.55 * r2 * r2 + (kind > 0.5 && kind < 1.5 ? 0.10 : 0.0));
  vSoft = 0.0; vAlpha = clamp(uLight * 1.6, 0.0, 1.0);

  if (kind > 1.5) {
    float blur = clamp(abs(z - uFocus) / 3.2, 0.0, 1.0);
    size = size * (0.8 + blur * 2.0 * r2 * r2);
    vSoft = blur;
    vAlpha = (0.55 + 0.45 * sin(uTime * 0.9 + r * 50.0)) / (1.0 + blur * 9.0 * r2);
    c = mix(vec3(0.35, 0.50, 1.0), vec3(0.9), r2) * 0.38;
    vAlpha *= smoothstep(0.4, 1.3, z);
  }
  // A picture needs grains just large enough to touch.
  if (form == 2 && kind < 1.5) size = mix(size, uScreenGrain, 1.0 - 0.6 * off);
  // Grains about to hit the lens shrink away instead of filling it.
  if (kind < 1.5) size *= smoothstep(0.03, 0.9, z);
  float px = size * uPx / z;
  // Below a pixel, dim instead of shrinking: no shimmer.
  float cover = min(px * px, 1.0);
  gl_PointSize = clamp(px, 1.0, uMaxSize);
  c *= mix(1.0, cover, 0.8);

  // Depth haze.
  c *= mix(1.0, 0.30, smoothstep(uFocus - 0.7, uFocus + 1.9, z) * (1.0 - uFall * (1.0 - away)) * (form < 2 ? 1.0 : 0.5));

  // Where grains cross the headline they go dark, so white letters stay whole.
  vec2 uv = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
  vec2 fq = max(abs(uv - uFlag.xy) - uFlag.zw, 0.0);
  float flag = uFlagOn * (1.0 - smoothstep(0.0, 0.07, length(fq)));
  c *= mix(1.0, 0.42, flag) * mix(1.0, 0.30, smoothstep(0.905, 0.955, uv.y));

  vColor = c * uLight;
}
`;

export const particleFragment = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 o;
in vec3 vColor;
in float vAlpha;
in float vSoft;
void main(){
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r = dot(q, q);
#ifdef LOOSE
  float a = mix(exp(-r * 3.0), 1.0 - smoothstep(0.62, 1.0, r), vSoft) * vAlpha * step(r, 1.0);
  o = vec4(vColor * a, a * 0.25);
#else
  if (r > 1.0) discard;
  o = vec4(vColor * (1.0 - 0.35 * r), vAlpha);
#endif
}
`;

/** Resolve: glare, a breath of haze, tone curve, grain. */
export const compositeFragment = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 o;
in vec2 vUv;
uniform sampler2D tColor;
uniform float uTime, uLight, uAspect;
uniform vec2 uCenterNdc;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return 0.55 * noise(p) + 0.28 * noise(p * 2.1 + 7.3) + 0.17 * noise(p * 4.3 + 1.7); }

vec3 bicubic(vec2 uv, float lod){
  vec2 size = vec2(textureSize(tColor, int(lod)));
  vec2 st = uv * size - 0.5, f = fract(st), i = floor(st);
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w3 = f * f * f / 6.0;
  vec2 w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (i + vec2(-1.0) + w1 / g0 + 0.5) / size, h1 = (i + 1.0 + w3 / g1 + 0.5) / size;
  return (g0.y * (g0.x * textureLod(tColor, h0, lod) + g1.x * textureLod(tColor, vec2(h1.x, h0.y), lod))
        + g1.y * (g0.x * textureLod(tColor, vec2(h0.x, h1.y), lod) + g1.x * textureLod(tColor, h1, lod))).rgb;
}
vec3 tone(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

void main(){
  vec4 s = textureLod(tColor, vUv, 0.0);
  float a = clamp(s.a, 0.0, 1.0);
  vec3 glare = bicubic(vUv, 2.0) * 0.10 + bicubic(vUv, 3.0) * 0.09 + bicubic(vUv, 4.0) * 0.08
             + bicubic(vUv, 5.0) * 0.07 + bicubic(vUv, 6.0) * 0.06;
  vec2 q = (vUv * 2.0 - 1.0 - uCenterNdc) * vec2(uAspect, 1.0);
  float n = fbm(q * 0.9 + vec2(uTime * 0.02, -uTime * 0.012) + 1.4 * fbm(q * 0.7 - uTime * 0.015));
  vec3 haze = mix(vec3(0.006, 0.013, 0.036), vec3(0.011, 0.008, 0.036), clamp(0.5 - q.x * 0.35, 0.0, 1.0))
            * exp(-dot(q, q) * 0.5) * smoothstep(0.10, 1.0, n) * uLight;
  vec3 col = srgb(tone(s.rgb));
  col = 1.0 - (1.0 - col) * (1.0 - srgb(tone(glare + haze)) * (1.0 - 0.5 * a));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.010;
  o = vec4(max(col, 0.0), a);
}
`;
