/**
 * The Foundry hero scene: one fragment shader, one physical location.
 * A ladle pours molten metal into a precision casting mold on a steel bench; a shaft of light cuts
 * through dusty air; heat bends the air above the pour; a few controlled sparks leave the sprue.
 * Everything is procedural (no textures, no external assets). Coordinates: y up, 1 unit ≈ mold width.
 */
export const VERT = /* glsl */ `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;

const vec3 CARBON = vec3(0.067, 0.071, 0.063);
const vec3 ASH    = vec3(0.91, 0.894, 0.863);
const vec3 MOLTEN = vec3(1.0, 0.318, 0.0);
const vec3 AMBER  = vec3(1.0, 0.678, 0.259);

// sprue (pour point) on the mold's top plane
const vec2 SPRUE = vec2(-0.02, -0.078);

float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float h11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float vn(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s;
}
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdRBox(vec2 p, vec2 b, float r){ return sdBox(p, b - r) - r; }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, -s * p.x + c * p.y); }

// molten colour ramp: deep red -> orange -> amber -> white-hot
vec3 heat(float t){
  t = clamp(t, 0.0, 1.0);
  vec3 c = mix(vec3(0.38, 0.03, 0.0), MOLTEN, smoothstep(0.0, 0.45, t));
  c = mix(c, AMBER, smoothstep(0.4, 0.8, t));
  return mix(c, vec3(1.0, 0.93, 0.78), smoothstep(0.82, 1.0, t));
}

void main(){
  float aspect = uRes.x / uRes.y;
  float k = max(1.55, 1.32 / aspect);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p0 = (uv - 0.5) * vec2(aspect, 1.0) * k + vec2(0.0, -0.06);
  float px = k / uRes.y;           // one pixel in scene units
  float aa = px * 1.4;
  float T = uTime;

  // ── heat haze: air above the pour bends the whole background
  float hz = exp(-pow((p0.x + 0.02) / 0.3, 2.0)) * smoothstep(-0.14, 0.04, p0.y) * smoothstep(0.75, 0.1, p0.y);
  vec2 p = p0 + vec2(fbm(vec2(p0.x * 9.0, p0.y * 6.0 - T * 0.9)) - 0.5, fbm(vec2(p0.x * 8.0 + 7.0, p0.y * 6.0 - T * 0.7)) - 0.5) * 0.016 * hz;

  float flick = 0.92 + 0.08 * vn(vec2(T * 3.1, 1.7));
  float toSprue = length((p - SPRUE) * vec2(1.0, 1.25));

  // ── back wall: dark steel panels, lit from the pour
  vec3 col = CARBON * (0.55 + 0.9 * smoothstep(-0.9, 0.9, -p.x * 0.6 + p.y * 0.7));
  float panel = abs(fract((p.x + 0.12) / 0.62) - 0.5);
  col *= 0.78 + 0.22 * smoothstep(0.0, 0.012, 0.5 - panel);                         // seams
  col += ASH * 0.035 * smoothstep(0.012, 0.0, abs(panel - 0.488));                    // seam bevel catch-light
  col += ASH * 0.02 * (vn(vec2(p.x * 2.0, p.y * 180.0)) - 0.5);                       // brushed grain
  col += MOLTEN * exp(-toSprue * 2.1) * 0.30 * flick;                                // bounce on the wall
  col += AMBER * exp(-toSprue * 5.5) * 0.10 * flick;

  // ── light shafts through dusty air (fall off before the pour so the molten stays the brightest thing)
  vec2 sd = normalize(vec2(0.5, -1.0)); vec2 sn = vec2(-sd.y, sd.x);
  float shaft = 0.0;
  for (int i = 0; i < 2; i++){
    vec2 o = vec2(-0.72 - float(i) * 0.5, 1.0);
    float across = dot(p - o, sn) - float(i) * 0.05, along = dot(p - o, sd);
    float w = 0.17 + 0.06 * float(i);
    float s = smoothstep(w, 0.0, abs(across)) * smoothstep(0.0, 0.5, along) * smoothstep(1.9, 0.5, along);
    s *= 0.55 + 0.9 * fbm(vec2(across * 11.0 + float(i) * 4.0, along * 0.9 + T * 0.02));
    shaft += s * (0.075 - 0.03 * float(i));
  }
  col += vec3(0.95, 0.88, 0.78) * shaft;
  // dust motes drifting in the beam
  vec2 dp = p * 70.0 + vec2(T * 0.9, -T * 1.6);
  float mote = step(0.988, h21(floor(dp))) * smoothstep(0.5, 0.0, length(fract(dp) - 0.5)) * smoothstep(0.0, 0.07, shaft);
  col += AMBER * mote * 0.55;

  // ── overhead gantry arm + ladle (dark steel, rim-lit by the molten inside)
  float arm = sdBox(p - vec2(0.31, 0.95), vec2(0.035, 0.34));
  float armCol = smoothstep(aa, -aa, arm);
  vec3 steelDark = vec3(0.075, 0.08, 0.078);
  vec3 armC = steelDark * (0.7 + 0.9 * smoothstep(0.31 - 0.035, 0.31 + 0.035, p.x) ) + ASH * 0.16 * smoothstep(0.008, 0.0, abs(p.x - 0.282));
  col = mix(col, armC, armCol);
  float hinge = length(p - vec2(0.31, 0.64));
  col = mix(col, steelDark * 1.5 + ASH * 0.05 * smoothstep(0.03, 0.0, abs(hinge - 0.034)), smoothstep(0.052 + aa, 0.052 - aa, hinge));
  col = mix(col, steelDark * 0.6, smoothstep(0.022 + aa, 0.022 - aa, hinge));

  float ang = 0.5;
  vec2 lc = vec2(0.22, 0.66);
  vec2 q = rot(p - lc, -ang);
  float lad = sdRBox(q, vec2(0.215, 0.12), 0.055);
  lad = min(lad, sdBox(q - vec2(-0.235, 0.09), vec2(0.05, 0.016)) - 0.004);        // pouring lip
  float ladM = smoothstep(aa, -aa, lad);
  float shade = 0.55 + 0.9 * smoothstep(-0.15, 0.15, q.y) + 0.0;
  vec3 ladC = steelDark * shade;
  ladC += ASH * 0.20 * smoothstep(0.016, 0.0, abs(lad + 0.012)) * smoothstep(-0.2, 0.2, q.y);   // top rim catch-light
  ladC += ASH * 0.02 * (vn(vec2(q.x * 4.0, q.y * 220.0)) - 0.5);
  ladC += MOLTEN * 0.55 * exp(-length(p - vec2(0.02, 0.56)) * 8.0) * flick;        // lit by the molten at the lip
  ladC *= 1.0 - 0.45 * smoothstep(0.03, -0.12, q.y + 0.04) * 0.5;
  // reinforcing band
  ladC *= 0.85 + 0.15 * smoothstep(0.0, 0.01, abs(q.x - 0.03) - 0.012);
  col = mix(col, ladC, ladM);

  // ── bench plate
  float benchY = -0.52;
  if (p.y < benchY){
    float d = benchY - p.y;
    vec3 b = steelDark * (1.0 - 0.5 * smoothstep(0.0, 0.35, d)) * 1.25;
    b += ASH * 0.025 * (vn(vec2(p.x * 3.0, p.y * 240.0)) - 0.4);
    b += MOLTEN * 0.35 * exp(-abs(p.x + 0.02) * 3.6) * exp(-d * 6.5) * flick;      // glow cast on the bench
    b += AMBER * 0.10 * exp(-abs(p.x + 0.02) * 9.0) * exp(-d * 11.0);
    col = b;
  }
  col += ASH * 0.20 * smoothstep(aa * 1.2, 0.0, abs(p.y - benchY)) * (0.4 + 0.6 * exp(-abs(p.x) * 1.4));  // bench edge light
  col += MOLTEN * 0.4 * smoothstep(aa * 2.0, 0.0, abs(p.y - benchY + 0.012)) * exp(-abs(p.x + 0.02) * 4.0);

  // ── casting mold: front face, top plane, clamps, bolts, parting line
  vec2 mc = vec2(0.0, -0.31);
  float body = sdRBox(p - mc, vec2(0.38, 0.21), 0.012);
  float bodyM = smoothstep(aa, -aa, body);
  vec3 mold = vec3(0.07, 0.074, 0.072) * (0.6 + 0.8 * smoothstep(-0.52, -0.1, p.y));
  mold += ASH * 0.03 * (vn(vec2(p.x * 2.5, p.y * 300.0)) - 0.45);                   // brushed
  mold += ASH * 0.022 * smoothstep(0.0, 0.5, fbm(p * vec2(1.5, 40.0)));
  float edge = smoothstep(0.014, 0.0, -body);
  mold += mix(ASH * 0.07, AMBER * 0.35, exp(-toSprue * 2.5)) * edge;                 // chamfer catch-light
  // warm spill from the sprue
  mold += MOLTEN * 0.42 * exp(-toSprue * 3.6) * flick;
  // parting line: thin molten seam, hotter near the sprue
  float seam = smoothstep(0.0035, 0.0, abs(p.y - mc.y)) * smoothstep(0.38, 0.36, abs(p.x));
  mold += heat(0.55 + 0.4 * (0.5 + 0.5 * sin(T * 1.3 + p.x * 9.0))) * seam * (0.55 + 0.8 * exp(-abs(p.x + 0.02) * 4.0)) * flick;
  // clamps
  for (int i = 0; i < 2; i++){
    float sx = i == 0 ? -1.0 : 1.0;
    float cl = sdRBox(p - vec2(sx * 0.405, mc.y), vec2(0.026, 0.17), 0.008);
    vec3 cc = vec3(0.07, 0.074, 0.072) + ASH * 0.07 * smoothstep(0.006, 0.0, abs(p.x - sx * (0.405 - sx * 0.018)));
    float clm = smoothstep(aa, -aa, cl);
    col = mix(col, cc * (0.9 + 0.5 * exp(-toSprue * 2.0)), clm);
  }
  // bolts
  for (int i = 0; i < 4; i++){
    vec2 bp = vec2(i < 2 ? -0.325 : 0.325, (i == 0 || i == 2) ? mc.y + 0.15 : mc.y - 0.15);
    float bd = length(p - bp);
    vec3 bc = vec3(0.17) + ASH * 0.18 * smoothstep(0.02, -0.01, p.x - bp.x + p.y - bp.y);
    mold = mix(mold, bc * (0.6 + 0.8 * exp(-toSprue * 2.5)), smoothstep(0.019 + aa, 0.019 - aa, bd));
    mold = mix(mold, vec3(0.03), smoothstep(0.007 + aa, 0.007 - aa, bd));
  }
  col = mix(col, mold, bodyM);

  // top plane (we look slightly down on the mold)
  float topY0 = mc.y + 0.21, topY1 = topY0 + 0.052;
  float topShape = max(sdBox(p - vec2(0.0, (topY0 + topY1) * 0.5), vec2(0.38 - (p.y - topY0) * 0.55, 0.026)), 0.0);
  float topM = smoothstep(aa, -aa, topShape - 0.0) * step(topY0 - 0.001, p.y);
  vec3 topC = vec3(0.105, 0.108, 0.105) + ASH * 0.05 * (vn(vec2(p.x * 3.0, p.y * 260.0)) - 0.4);
  topC += MOLTEN * 0.55 * exp(-toSprue * 5.0) * flick;
  topC += ASH * 0.22 * smoothstep(0.008, 0.0, abs(p.y - topY1 + 0.004));
  col = mix(col, topC, topM);
  // sprue funnel: a dark throat full of molten
  vec2 fp = (p - SPRUE) / vec2(0.055, 0.017);
  float fun = length(fp);
  float funM = smoothstep(1.06, 0.94, fun);
  vec3 throat = mix(vec3(0.02), heat(0.7 + 0.3 * fbm(vec2(p.x * 60.0, T * 2.0))), smoothstep(0.9, 0.0, fun) * 0.9);
  col = mix(col, throat * 1.5, funM);
  col += ASH * 0.25 * smoothstep(0.08, 0.0, abs(fun - 1.0)) * step(SPRUE.y, p.y + 0.004);

  // ── molten stream
  float yTop = 0.575, yBot = SPRUE.y + 0.004;
  float t = clamp((yTop - p.y) / (yTop - yBot), 0.0, 1.0);
  float cx = 0.018 - 0.040 * pow(t, 1.4) + 0.0045 * sin(p.y * 15.0 - T * 2.6) * t;
  float wid = mix(0.034, 0.0155, pow(t, 0.55)) + 0.0025 * sin(p.y * 34.0 - T * 8.5);
  float dx = abs(p.x - cx) - wid;
  float inY = smoothstep(yTop + 0.006, yTop - 0.012, p.y) * smoothstep(yBot - 0.004, yBot + 0.012, p.y);
  float core = 1.0 - clamp(abs(p.x - cx) / wid, 0.0, 1.0);
  float fl = fbm(vec2((p.x - cx) * 52.0, p.y * 7.0 + T * 2.4));
  float fl2 = fbm(vec2((p.x - cx) * 110.0 + 3.0, p.y * 17.0 + T * 4.8));
  float temp = core * 0.62 + fl * 0.45 + fl2 * 0.18 - 0.02;
  vec3 mcol = heat(temp + 0.12) * 1.45;
  float sm = smoothstep(aa, -aa, dx) * inY;
  col = mix(col, mcol, sm);
  float halo = exp(-max(dx, 0.0) * 22.0) * inY;
  col += mix(MOLTEN, AMBER, 0.35) * halo * 0.42 * flick;
  col += MOLTEN * exp(-max(dx, 0.0) * 5.5) * inY * 0.10;
  // lip glow where the metal leaves the ladle, splash glow where it lands
  col += AMBER * exp(-length(p - vec2(0.018, 0.572)) * 22.0) * 0.55 * flick;
  col += mix(MOLTEN, AMBER, 0.5) * exp(-length((p - SPRUE) * vec2(1.0, 2.2)) * 13.0) * 0.75 * flick;
  col += vec3(1.0, 0.82, 0.55) * exp(-length((p - SPRUE) * vec2(1.0, 3.0)) * 34.0) * 0.5;

  // ── controlled sparks leaving the sprue
  float sparks = 0.0;
  for (int i = 0; i < 20; i++){
    float s = float(i) + 1.0;
    float per = 1.1 + 1.6 * h11(s * 3.7);
    float ph = fract(T / per + h11(s * 7.1));
    float on = step(0.32, h11(floor(T / per + h11(s * 7.1)) * 13.0 + s));
    float an = 3.14159 * (0.18 + 0.64 * h11(s * 11.3 + floor(T / per + h11(s * 7.1))));
    float spd = 0.20 + 0.38 * h11(s * 5.9);
    vec2 v = vec2(cos(an), sin(an)) * spd;
    float tt = ph * per * 0.55;
    vec2 pos = SPRUE + vec2(0.0, 0.012) + v * tt - vec2(0.0, 0.5 * 1.35 * tt * tt);
    vec2 pre = SPRUE + vec2(0.0, 0.012) + v * (tt - 0.025) - vec2(0.0, 0.5 * 1.35 * (tt - 0.025) * (tt - 0.025));
    float d = sdSeg(p0, pos, pre);
    float life = pow(1.0 - ph, 1.6) * smoothstep(0.0, 0.04, ph);
    sparks += on * life * smoothstep(0.0036, 0.0006, d);
  }
  col += mix(AMBER, vec3(1.0, 0.9, 0.7), 0.4) * sparks * 1.25;

  // ── atmosphere: low fog pooled on the bench, warm scatter around the pour
  float fog = fbm(vec2(p.x * 2.3 + T * 0.018, p.y * 3.4 - T * 0.01));
  col += vec3(0.5, 0.42, 0.35) * 0.075 * fog * smoothstep(-0.1, -0.7, p.y);
  col += MOLTEN * 0.05 * exp(-toSprue * 1.5) * (0.6 + fog);

  // ── grade: soft filmic shoulder, vignette, grain
  col = 1.0 - exp(-col * 1.45);
  vec2 vv = uv - vec2(0.5, 0.52);
  col *= 1.0 - 0.55 * smoothstep(0.25, 0.95, length(vv * vec2(1.0, 0.9)));
  col += (h21(gl_FragCoord.xy + floor(T * 24.0)) - 0.5) * 0.028;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;
