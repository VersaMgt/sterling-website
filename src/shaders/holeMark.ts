/**
 * The small black hole inside the strategy diagram: the ringed look from Figma,
 * with the swirling gas from the Framer prototype. Painted rather than ray-traced,
 * so it is cheap to draw.
 */
export const holeMarkFragment = `precision highp float;
uniform vec2 uRes;
uniform float uTime;

const float CORE = 0.223;
const float RING = 0.600;
const float DISK = 0.845;
const float TILT = 0.150;

const vec3 DARK  = vec3(0.180, 0.275, 0.240);
const vec3 LIGHT = vec3(0.945, 1.000, 0.880);
const vec3 LIME  = vec3(0.735, 0.950, 0.420);
const vec3 SLATE = vec3(0.208, 0.290, 0.310);

float hash(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}

// Thin bright threads in dark gas. Inner gas turns faster than outer gas.
float threads(vec2 dir,float r){
  float turn=0.42/pow(max(r,0.25),1.5);
  vec2 q=rot(dir,-uTime*turn);
  float n=noise(vec3(q*0.9,r*26.0))*0.62+noise(vec3(q*1.6,r*58.0))*0.38;
  return smoothstep(0.42,0.74,n);
}

void main(){
  vec2 p=(gl_FragCoord.xy-0.5*uRes)/(0.5*min(uRes.x,uRes.y));
  float px=2.0/min(uRes.x,uRes.y);
  float d=length(p);

  // Soft lime light around everything. Colours are premultiplied by alpha.
  float halo=0.62*exp(-max(d-RING,0.0)*6.0)*(1.0-smoothstep(0.72,1.0,d));
  vec3 col=LIME*halo;
  float a=halo;

  // The far side of the disk, bent into rings above and below the core.
  float ring=1.0-smoothstep(RING-px,RING+px,d);
  float t=threads(p/max(d,1e-3),d);
  t=max(t,exp(-pow((d-RING*0.980)/0.028,2.0)));
  t=max(t,0.9*exp(-pow((d-CORE*1.22)/0.022,2.0)));
  float shade=0.98+0.12*p.y/RING;
  vec3 ringCol=mix(DARK*shade,mix(LIME,LIGHT,0.72),t);
  col=mix(col,ringCol,ring);a=mix(a,1.0,ring);

  float core=1.0-smoothstep(CORE-px,CORE+px,d);
  vec3 coreCol=mix(SLATE*0.62,SLATE*1.12,0.5+0.5*p.y/CORE);
  col=mix(col,coreCol,core);

  // The disk seen almost edge-on. Its near half passes in front of the core.
  vec2 q=vec2(p.x,p.y/TILT);
  float r=length(q);
  float band=smoothstep(CORE*1.25,CORE*1.45,r)*(1.0-smoothstep(DISK-0.02,DISK,r));
  float front=smoothstep(px,-px,p.y);
  band*=mix(1.0-core,1.0,front);
  float g=threads(q/max(r,1e-3),r);
  g=max(g,0.85*exp(-pow((r-DISK*0.955)/0.020,2.0)));
  g=max(g,exp(-pow((r-CORE*1.55)/0.030,2.0)));
  vec3 diskCol=mix(DARK*0.85,mix(LIME,LIGHT,0.80),g);
  col=mix(col,diskCol,band);a=mix(a,1.0,band);

  gl_FragColor=vec4(col,a);
}`;
