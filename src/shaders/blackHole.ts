/**
 * Ray-traced black hole, ported unchanged from the Sterling Framer prototype.
 *
 * Each pixel fires a ray that is bent by gravity as it marches towards the hole.
 * Rays crossing the disk pick up colour; rays reaching the horizon stay dark.
 */
export const blackHoleFragment = `precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform float uProgress;   // 0 = far orbit, 1 = crossed the horizon
uniform vec2  uPointer;    // -1..1
uniform float uSteps;      // quality (max 170)
uniform vec3  uEmber;      // disk body colour
uniform vec3  uIce;        // blueshift (approaching side)
uniform vec3  uHot;        // white-hot inner edge
uniform float uStars;      // star field intensity
uniform vec3  uVoid;       // background tint
uniform sampler2D uSkyTex;
uniform float uHasSky;
uniform float uLift;       // how far above the centre the hole starts, in pixels
uniform float uIntro;      // 0..1 load-in: the camera falls in from far away

#define MAX_STEPS 170
#define RIN 2.6
#define ROUT 13.0

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hash3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

vec3 sky(vec3 d){
  vec3 col = vec3(0.0);
  if (uHasSky > 0.5) {
    float a = 0.55, b = -0.35;
    d = vec3(d.x, d.y * cos(a) - d.z * sin(a), d.y * sin(a) + d.z * cos(a));
    d = vec3(d.x * cos(b) - d.y * sin(b), d.x * sin(b) + d.y * cos(b), d.z);
    vec2 st = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, acos(clamp(d.y, -1.0, 1.0)) / 3.1415926);
    vec3 t = texture2D(uSkyTex, st).rgb;
    return t * t * 1.4 * uStars;
  }
  vec3 g = d * 140.0;
  vec3 id = floor(g);
  vec3 f = fract(g) - 0.5;
  float h = hash3(id);
  if (h > 0.97){
    float s = length(f - (vec3(hash3(id + 1.3), hash3(id + 2.7), hash3(id + 5.1)) - 0.5) * 0.6);
    col += vec3(0.9, 0.92, 1.0) * smoothstep(0.09, 0.0, s) * (h - 0.97) * 30.0;
  }
  return col * uStars;
}

// radial emission profile of the disk (0..1)
float profile(float r){
  return smoothstep(RIN, RIN + 0.5, r) * (1.0 - smoothstep(4.0, ROUT, r));
}

vec3 lavaRamp(float T){
  // black crust -> blood red -> ember -> gold -> white heat
  vec3 c = mix(vec3(0.02, 0.005, 0.0), uEmber * vec3(0.55, 0.12, 0.04), smoothstep(0.0, 0.25, T));
  c = mix(c, uEmber, smoothstep(0.2, 0.55, T));
  c = mix(c, mix(uEmber, uHot, 0.55) * vec3(1.0, 0.85, 0.5) + vec3(0.2, 0.1, 0.0), smoothstep(0.5, 0.8, T));
  c = mix(c, uHot, smoothstep(0.78, 1.0, T));
  return c;
}

vec4 diskField(float swirl, float r){
  vec2 q = vec2(swirl * 2.2, r * 1.7);
  vec2 w = vec2(fbm(q + vec2(0.0, uTime * 0.05)), fbm(q + vec2(5.2, 1.3) - uTime * 0.04));
  float n = fbm(q * 1.3 + 2.6 * w);
  float ridge = 1.0 - abs(2.0 * fbm(q * 2.4 + 1.7 * w + 9.0) - 1.0);
  float sp = noise(vec2(swirl * 44.0, r * 30.0)) * noise(vec2(swirl * 21.0 + 5.0, r * 57.0));
  return vec4(n, ridge, sp, 0.0);
}

vec3 diskColor(vec3 hit, vec3 rayDir, float r, out float alpha){
  float ang = atan(hit.z, hit.x);
  float omega = 1.6 / pow(r, 1.5);
  float spin = uTime * omega;
  // seamless in angle: blend the field with its copy one turn back so atan() never shows a seam
  float tw = (ang + 3.14159265) / 6.2831853;
  vec4 fA = diskField(ang + spin, r);
  vec4 fB = diskField(ang - 6.2831853 + spin, r);
  vec4 f = mix(fA, fB, smoothstep(0.88, 1.0, tw));
  float n = f.x;
  float veins = pow(f.y, 4.0);                     // incandescent cracks
  float crust = smoothstep(0.42, 0.66, n);           // cooled plates
  float t = clamp((r - RIN) / (ROUT - RIN), 0.0, 1.0);
  float heat = pow(1.0 - t, 1.8);
  float T = clamp(0.18 + 0.55 * heat + 0.55 * veins * (1.0 - 0.6 * crust) - 0.35 * crust * (1.0 - heat), 0.0, 1.0);
  float sparkle = pow(f.z, 5.0) * 22.0;

  vec3 tangent = normalize(vec3(-hit.z, 0.0, hit.x));
  float v = sqrt(0.5 / r);
  float approach = dot(tangent, -rayDir) * v;
  float beam = pow(clamp(1.0 + approach * 1.2, 0.35, 2.1), 2.6);

  float dens = profile(r) * (0.42 + 0.95 * veins + 0.4 * (1.0 - crust)) + profile(r) * sparkle * 0.4;
  vec3 base = lavaRamp(T);
  base = mix(base, uIce, smoothstep(0.08, 0.35, approach) * 0.18 * (1.0 - crust));
  base += uHot * sparkle * 0.12;

  alpha = clamp(dens * (0.5 + heat), 0.0, 1.0);
  return base * dens * beam * (0.9 + 2.4 * heat);
}

void main(){
  float fitS = uRes.x > uRes.y ? min(uRes.y, uRes.x * 0.62) : uRes.x * 1.05;

  float p = clamp(uProgress, 0.0, 1.0);
  float e = p * p * (3.0 - 2.0 * p);
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes - vec2(0.0, uLift * (1.0 - e))) / fitS;
  // log-space zoom: the camera responds from the first pixel of scroll
  float dist = exp(mix(log(20.0), log(1.25), p));
  float ie = 1.0 - pow(1.0 - clamp(uIntro, 0.0, 1.0), 3.0);
  dist *= mix(2.8, 1.0, ie);
  float elev = mix(0.13, 0.04, p) + uPointer.y * 0.035 * (1.0 - e) + (1.0 - ie) * 0.12;
  float az   = uPointer.x * 0.1 * (1.0 - e) + uTime * 0.01;
  vec3 ro = dist * vec3(cos(elev) * sin(az), sin(elev), cos(elev) * cos(az));
  vec3 fw = normalize(-ro);
  vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
  vec3 up = cross(fw, rt);
  float fov = mix(1.25, 2.0, p);
  float roll = mix(-0.05, 0.3, e);
  mat2 R = mat2(cos(roll), -sin(roll), sin(roll), cos(roll));
  vec2 uvr = R * uv;
  vec3 rd = normalize(fw * fov + rt * uvr.x + up * uvr.y);

  vec3 pos = ro;
  vec3 vel = rd;
  vec3 h = cross(pos, vel);
  float h2 = dot(h, h);

  vec3 col = vec3(0.0);
  vec3 glow = vec3(0.0);
  float trans = 1.0;
  bool captured = false;
  float minR = 1e3;

  for (int i = 0; i < MAX_STEPS; i++){
    if (float(i) >= uSteps) break;
    float r2 = dot(pos, pos);
    float r = sqrt(r2);
    minR = min(minR, r);
    if (r < 1.0){ captured = true; break; }
    if (r > 48.0) break;
    float dt = clamp(0.085 * r, 0.03, 1.8);
    vec3 acc = -1.5 * h2 * pos / (r2 * r2 * r);
    vel += acc * dt;
    vec3 np = pos + vel * dt;
    // volumetric haze hugging the disk: gives the film's soft bloom, and it is lensed too
    float rr = length(pos.xz);
    float haze = exp(-abs(pos.y) * 2.2) * profile(rr) * pow(max(0.0, 1.0 - (rr - RIN) / (ROUT - RIN)), 1.6);
    glow += uEmber * haze * dt * 0.03 * trans;
    if (pos.y * np.y < 0.0){
      float k = pos.y / (pos.y - np.y);
      vec3 hit = mix(pos, np, k);
      float hr = length(hit.xz);
      if (hr > RIN && hr < ROUT){
        float a;
        vec3 c = diskColor(hit, normalize(vel), hr, a);
        col += c * trans;
        trans *= 1.0 - a * 0.9;
        if (trans < 0.02) break;
      }
    }
    pos = np;
  }

  if (!captured) col += sky(normalize(vel)) * trans;
  col += glow;

  // photon ring: rays that skimmed the photon sphere
  float ring = exp(-pow((minR - 1.52) * 9.0, 2.0)) + 0.35 * exp(-pow((minR - 1.6) * 2.5, 2.0));
  col += uHot * ring * 0.7 * (captured ? 0.0 : 1.0);
  // broad bloom around the whole lens, strongest just outside the shadow
  float halo = exp(-max(minR - 1.5, 0.0) * 0.42);
  col += uEmber * vec3(1.0, 0.6, 0.4) * halo * 0.07 * (captured ? 0.0 : 1.0);

  float dark = smoothstep(0.82, 0.98, p);
  col *= 1.0 - dark;

  col *= smoothstep(0.0, 0.4, uIntro);
  // filmic tone map, soft grade + grain
  col = 1.0 - exp(-col * 1.1);
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, 1.2);
  col = pow(max(col, 0.0), vec3(1.05));
  col += uVoid * (1.0 - l) * (1.0 - dark);
  col = mix(col, uVoid, dark);
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.016;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;
