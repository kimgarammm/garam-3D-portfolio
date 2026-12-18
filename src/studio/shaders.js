import { clockSurface } from './clock.js'

// Colors and canvas artwork in this material are authored in display sRGB.
export const shadowUV = `
vec2 lightUV(vec3 p) {
  return (p.xz + p.y * vec2(1.64, .61) + vec2(5.5, 4.4)) / vec2(15.72, 11.2);
}`

export const roomVertex = `
attribute vec3 pigment;
attribute vec3 surface;
varying vec3 tint, attrs, p;
varying vec2 st;
void main() {
  p = position;
  st = uv;
  tint = pigment;
  attrs = surface;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`

export const roomFragment = shadowUV + `
uniform sampler2D shadowMapBaked, mapArt, monitorArt, notebookArt, signatureArt, nightSky;
uniform highp int clockMask;
uniform float train;
uniform bool isolateMap;
uniform float reading;
varying vec3 tint, attrs, p;
varying vec2 st;

float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float pool(vec3 delta,vec3 falloff){
  return 1./(1.+dot(delta*delta,falloff));
}
float shadowAt(vec2 v){
  return 1.-smoothstep(p.y+.017,p.y+.055,texture2D(shadowMapBaked,v).r*5.);
}
void main() {
  float k=floor(attrs.x+.5);
  if (isolateMap && attrs.z<.5) discard;
  if (k==10.) {gl_FragColor=texture2D(mapArt,st);return;}
  if (k==11.) {gl_FragColor=mix(texture2D(monitorArt,st),vec4(.047,.098,.133,1.),reading);return;}
  if (k==12.) {gl_FragColor=mix(texture2D(notebookArt,st),vec4(.78,.56,.36,1.),reading);return;}
  if (k==13.) {gl_FragColor=texture2D(signatureArt,st);return;}
  int segment=int(k)-${clockSurface};
  if (segment>=0) {
    bool lit=(clockMask & (1 << segment))!=0;
    gl_FragColor=vec4(lit ? tint : tint*vec3(.22,.22,.44),1.);
    return;
  }
  if (k==3.) {
    gl_FragColor=texture2D(nightSky,vec2((3.051-p.z)/6.14,(p.y-.99)/2.6));return;
  }
  if(k==4.) {gl_FragColor=vec4(.65,.97,1.,1.);return;}
  if(k==6.) {gl_FragColor=vec4(1.,.89,.67,1.);return;}

  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  if(!gl_FrontFacing)n=-n;
  float x=p.x,y=p.y,z=p.z;
  float fill=.756+dot(n,vec3(-.062,.199,.149));
  vec2 coord=lightUV(p);
  vec2 h=vec2(.00085,0.);
  float light=max(0.,dot(n,vec3(-.77,.58,-.29))) *.088*
    (shadowAt(coord+h.xy)+shadowAt(coord-h.xy)+shadowAt(coord+h.yx)+shadowAt(coord-h.yx));

  float windowLight=pool(p-vec3(-4.96,1.65,0.),vec3(1.53,.44,0.));
  float monitor=pool(p-vec3(-3.52,1.49,-.21),vec3(2.55,2.48,1.03));
  float amber=pool(p-vec3(3.09,1.61,1.079),vec3(2.2,2.03,2.27));
  float shelf=pool(p-vec3(3.71,2.254,-3.34),vec3(1.27,1.3,2.));
  float poster=pool(vec3(max(0.,abs(x-.08)-1.75),y-1.55,z+3.22),vec3(1.38,.61,1.94));
  float clockLight=pool(p-vec3(-3.524,2.842,-3.51),vec3(2.14,3.1,2.22));
  float pink=poster+.673*shelf;
  float gold=1.081*amber+.097*shelf+.066;
  float cyan=.631*windowLight+.81*monitor+.071*clockLight;
  float refl=0.;
  if(k==1. && y>0.) {
    float row=(z+4.)*3.84;
    if(fract(row)<.017||fract((x+12.+mod(floor(row),3.)*.93)/2.85)<.0025)fill-=.104;
    fill+=.02*sin(floor(row)*1.47)+.016*sin(z*352.+x*1.34);
    fill*=1.-.418*sat(1.-.86*(sq(x+2.24)+sq(z-.49)))-.23*sat(1.-abs(z+3.1))
      -.46*sat(1.-2.06*(sq(x+4.06)+sq(z-2.68)))-.37*sat(1.-2.2*(sq(x-2.27)+sq(z-2.34)));
    refl=.18*sat(1.-abs(x-.18)*.45)*sat(1.-abs(z+2.97)*.28);
  }
  if(k==2.)fill+=.04*sin((z+x*.064)*428.+.51*sin(x*4.6));
  if(y<.15)fill-=.12*sat(1.-min(x+5.04,z+3.55)*2.);
  float gloss=attrs.y*pow(.5+.5*cos(dot(n,vec3(6.,3.1,2.96))),3.);
  vec3 diffuse=vec3(.092,.136,.279)+gold*vec3(1.09,.625,.118)+pink*vec3(.46,.05,.433)+cyan*vec3(.056,.555,.818);
  vec3 color=tint*(fill*diffuse+light*vec3(.27,.47,1.21));
  color+=(pink*vec3(31.,0.,30.)+gold*vec3(21.,11.,0.)+cyan*vec3(0.,21.,39.)+
    vec3(0.,clockLight*31.,5.)+refl*vec3(169.,19.,85.)+gloss*vec3(92.,83.,86.))/255.;
  color+=vec3(.12,.03,.10)*pink*pink + vec3(.055,.02,.003)*amber + vec3(.01,.044,.071)*cyan;
  if (z< -3.58 && x< -2. && y>1.67) {
    color+=vec3(.012,.322,.09)*exp(-2.*sq(x+3.524)-5.*sq(y-2.842));
  }
  if(x< -3.32&&y>.64&&y<3.5&&abs(z)<3.1) {
    float d=train-(3.051-z)*144.;
    float moving=sat((d+126.)/250.)*sat((1455.-d)/230.)*(.78+.22*cos(d*6.283/343.));
    color+=vec3(.229,.11,.036)*moving*sat((-x-3.32)*.55)*(.65+n.y*.32);
  }
  color+=.012*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5);
  gl_FragColor=vec4(color,1.);
}`

export const catVertex = `
attribute vec3 pigment;
varying vec3 p,tint,curvedNormal;
void main() {
  p = position;
  tint = pigment;
  curvedNormal = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`

export const catFragment = `
varying vec3 p,tint,curvedNormal;
void main() {
  vec3 eye=normalize(cameraPosition-p);
  vec3 n=normalize(curvedNormal);
  if(dot(n,eye)<0.) n=-n;
  float rim=pow(clamp(1.-dot(n,eye),0.,1.),3.);
  float cool=clamp(dot(n,vec3(-.84,.18,.2)),0.,1.);
  float rose=clamp(dot(n,vec3(.51,.26,-.63)),0.,1.);
  float level=.661+.193*n.y+.091*n.z-.168*clamp(1.-p.y*4.,0.,1.);
  float warm=max(0.,1.-abs(p.x-2.64)*.40-abs(p.z-1.6)*.38);
  vec3 glaze=vec3(.058+rose*.276+rim*.084,.091+cool*.10,.174+rose*.14+cool*.147+rim*.163);
  gl_FragColor=vec4(tint*(level+glaze+warm*vec3(.14,.05,-.06)),1.);
}`

export const footFragment = `
varying vec2 st;
uniform vec3 feet[4];
uniform vec3 head;
void main() {
  vec2 v=(st-.5)*vec2(2.14,-2.22);
  vec2 offset=v-vec2(.12,-.08);
  float dim=.54*pow(max(0.,1.-dot(v*v,vec2(4.8,1.43))),2.)
    +.28*pow(max(0.,1.-dot(offset*offset,vec2(1.8,1.09))),2.);
  vec2 cheek=v-head.xz;
  dim+=.58*max(0.,1.-dot(cheek,cheek)*10.)*clamp((.49-head.y)*5.,0.,1.);
  for(int i=0;i<4;i++){
    vec2 dist=v-feet[i].xz-vec2(0.,.027);
    dim+=.51*pow(max(0.,1.-dot(dist*dist,vec2(55.,36.))),2.)*clamp(1.-(feet[i].y-.065)*14.,0.,1.);
  }
  gl_FragColor=vec4(0.,0.,0.,min(.78,dim));
}`
