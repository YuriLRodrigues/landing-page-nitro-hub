import { createPixels } from "@/components/motion/gl";
import { createRace } from "@/components/race/race-renderer";

import { SLOTS } from "./frame-meter";

/**
 * O portal: o anel de 180 chamas vira a boca de um tubo, com o jogo do outro lado e um piso molhado que reflete tudo. Fora
 * do anel o desenho é transparente, e quem aparece é o fundo do site.
 */
const FRAGMENT = `precision highp float;
uniform vec2 uCenter,uTilt,uCam,uGame,uTexture;
uniform float uHeight,uR,uTime,uHead,uFloor,uMirror,uOpen,uCamH,uGas;
uniform vec3 uPointer;
uniform sampler2D uRace,uFrames;
const float N=${SLOTS}.,DEPTH=.55;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// ruído que emenda na volta: x repete a cada k
float noise(float x,float y,float k){
  vec2 i=vec2(floor(x),floor(y)),f=vec2(fract(x),fract(y));f=f*f*(3.-2.*f);
  float a=mod(i.x,k),b=mod(i.x+1.,k);
  return mix(mix(hash2(vec2(a,i.y)),hash2(vec2(b,i.y)),f.x),mix(hash2(vec2(a,i.y+1.)),hash2(vec2(b,i.y+1.)),f.x),f.y);
}
vec2 slot(float i){return texture2D(uFrames,vec2((mod(i,N)+.5)/N,.5)).ra;}
vec3 clean(float q){return mix(mix(vec3(.80,.93,1.),vec3(.27,.60,1.),smoothstep(0.,.26,q)),vec3(.47,.37,1.),smoothstep(.2,.8,q));}
vec3 rich(float q){return mix(vec3(1.,.95,.78),vec3(1.,.60,.12),smoothstep(0.,.55,q));}
float alpha;
float peak(vec3 c){return clamp(max(c.r,max(c.g,c.b)),0.,1.);}

vec3 flames(vec2 P,float r){
  float h=r-1.,turn=fract(atan(P.x,P.y)/6.2831853+1.);
  float ray=noise(turn*14.+uTime*.05,uTime*.12,14.)*.6+noise(turn*37.,uTime*.2,37.)*.4;
  vec3 c=vec3(.10,.11,.42)*exp(-h*1.7)*(.35+ray*1.1)*(1.+uGas*.5)*smoothstep(1.7,.7,h);
  if(h>.95)return c;
  float sway=(noise(turn*24.,uTime*.9-h*3.,24.)-.5)*.035;
  float a=fract(turn+sway*h),s=a*N,i=floor(s),f=s-i-.5;
  vec2 mid=slot(i),side=slot(i+(f>0.?1.:-1.)),m=mix(mid,side,abs(f)*.8);
  float age=mod(uHead-1.-i+N,N)/N;
  float lick=noise(a*90.,h*5.-uTime*3.2,90.)*.65+noise(a*180.,h*11.-uTime*5.,180.)*.35;
  vec2 d=(gl_FragCoord.xy-uPointer.xy)/uR;
  float near=exp(-dot(d,d)*6.)*uPointer.z;
  float gas=.23*(1.+uGas*.8)*(.62+.6*lick)*(1.+near*1.3)*(1.+exp(-age*26.)*.35);
  float len=min(gas*(.25+.75*m.x*5.),.9),q=clamp(h/max(len,.001),0.,1.);
  float w=mix(.47,.1,sqrt(q));
  float jet=(1.-smoothstep(w*.45,w+.12,abs(f)))*pow(1.-q,.75);
  float veil=exp(-h/max(len*.42,.001))*.5;
  return c+mix(clean(q),rich(q),max(mid.y,m.y*.9))*(jet*1.2+veil)*mix(1.,.66,smoothstep(0.,.85,age));
}
// por dentro do tubo: uma fenda de luz para cada chama, correndo para o fundo
vec3 tube(vec3 X,float w){
  float s=fract(atan(X.x,X.y)/6.2831853+1.)*N,i=floor(s),f=abs(s-i-.5);
  vec2 q=slot(i);
  float run=fract(w*.8-uTime*(.35+.25*hash(i))+hash(i+3.));
  float slit=smoothstep(.34,.20,f);
  vec3 tint=mix(mix(vec3(.30,.58,1.),vec3(.45,.34,1.),w),vec3(1.,.62,.16),q.y);
  vec3 c=vec3(.020,.022,.060)+vec3(.10,.13,.42)*exp(-w*2.6)*.8;
  c+=tint*slit*(exp(-w*2.2)*.75+smoothstep(.55,1.,run)*.85*(1.-w*.4))*(.6+q.x*2.);
  c*=.55+.45*smoothstep(.06,.12,abs(fract(w*4.)-.5));
  return c+vec3(.55,.70,1.)*exp(-(1.-w)*34.)*.55;
}
// O jogo já vem desenhado numa textura. Aqui é fim de tarde: perto do horizonte o azul da pista vira brasa, e o alto do céu
// continua noite. Espelhado, a curva também muda de lado.
vec3 game(vec2 p){
  vec2 uv=(p-uCam)/uCamH;
  vec2 at=clamp(vec2(-uv.x,uv.y)*uGame.y+.5*uGame,vec2(1.),uGame-1.);
  vec3 c=texture2D(uRace,at/uTexture).rgb;
  float sky=uv.y+.045;
  float dusk=sky>0.?smoothstep(.40,.02,sky):smoothstep(-.42,-.02,sky)*.8;
  vec3 ember=vec3(c.b*1.06,c.g*.78+c.r*.10,c.r*.72+c.b*.12);
  c=mix(c,ember,dusk*.92);
  return c+vec3(.055,.012,.045)*smoothstep(.5,0.,abs(sky))*smoothstep(-.2,.1,sky);
}
vec3 scene(vec2 p){
  alpha=1.;
  vec2 q=(p-uCenter)/uR;
  float ca=cos(uTilt.x),sa=sin(uTilt.x),cb=cos(uTilt.y),sb=sin(uTilt.y);
  mat3 M=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca)*mat3(1.,0.,0.,0.,cb,sb,0.,-sb,cb);
  vec3 o=M*vec3(0.,0.,3.2),d=M*normalize(vec3(q,-3.2));
  vec3 P=o+d*(-o.z/d.z);float r=length(P.xy);
  vec3 rim=vec3(.80,.92,1.)*exp(-abs(r-1.)*uR*.55)*.9;
  if(r>1.){vec3 f=r>2.8?vec3(0.):flames(P.xy,r)+rim;alpha=peak(f);return f;}
  float A=dot(d.xy,d.xy),B=dot(o.xy,d.xy),C=dot(o.xy,o.xy)-1.;
  float s=(-B+sqrt(max(B*B-A*C,0.)))/max(A,1e-6);
  float w=-(o.z+d.z*s)/DEPTH;
  if(w<1.)return tube(o+d*s,clamp(w,0.,1.))+rim;
  vec3 F=o+d*((-DEPTH-o.z)/d.z);float back=length(F.xy);
  // parado, a luz do jogo baixa no meio para o número aparecer; atravessando, ela volta inteira
  vec3 c=game(p)*mix(mix(.42,.80,smoothstep(.45,1.,back)),1.,uOpen);
  return c+vec3(.14,.18,.55)*exp(-(1.-back)*9.)*.6+rim;
}
void main(){
  vec2 p=gl_FragCoord.xy;
  vec3 c;float a;
  float k=uFloor-p.y;
  if(k>0.&&uMirror>0.){
    // piso: espelho com ondas que crescem para perto
    float z=k/uHeight;
    float wave=noise(p.x/uHeight*16./(z*3.+.3)+90.,2./(z+.03)+uTime*.35,999.)-.5;
    vec3 m=scene(vec2(p.x+wave*k*.30,uFloor+k*(1.+.12*wave)))*exp(-k/(uR*.95))*.46;
    float side=(p.x-uCenter.x)/(uR*1.3);side=exp(-side*side);
    m+=vec3(.10,.12,.40)*side*exp(-z*9.)*.5+vec3(.35,.45,1.)*exp(-k*.35)*.10*side;
    float am=peak(m);
    vec3 above=scene(p);
    c=mix(above,m,uMirror);a=mix(alpha,am,uMirror);
  }else{c=scene(p);a=alpha;}
  c+=(hash2(p+fract(uTime))-.5)*.014*a;
  gl_FragColor=vec4(min(max(c,0.),vec3(a)),a);
}`;

export type PortalFrame = {
  /** Em pixels de CSS, a partir do canto de cima do palco. */
  x: number;
  y: number;
  radius: number;
  /** Inclinação do anel, em radianos. */
  tilt: [number, number];
  /** Linha do piso, e quanto dele se vê (0 a 1). */
  floor: number;
  mirror: number;
  /** 0 no anel fechado, 1 dentro do jogo. */
  open: number;
  gas: number;
  /** Centro e altura do quadro do jogo. */
  camera: { x: number; y: number; height: number };
  pointer: [number, number, number];
  time: number;
  race: { distance: number; ship: number; curve: number; boost: number };
  /** Teto de pixels da pista, que é a parte cara. O portal amplia o que faltar. */
  racePixels: number;
  slots: Float32Array;
  head: number;
  typical: number;
};

export type PortalRenderer = NonNullable<Awaited<ReturnType<typeof createPortal>>>;

const RACE_UNIFORMS = ["uRes", "uTime", "uShip", "uCurve", "uBoost", "uLife"] as const;
const UNIFORMS = [
  ...["uCenter", "uTilt", "uCam", "uGame", "uTexture", "uHeight", "uR", "uTime", "uHead", "uFloor"],
  ...["uMirror", "uOpen", "uCamH", "uGas", "uPointer", "uRace", "uFrames"],
] as const;

/**
 * Dois desenhos no mesmo contexto: a pista de components/race, num quadro do tamanho que o anel mostra, e o portal por cima.
 * O programa da pista é o mesmo das outras cenas, então a placa já o tem pronto quando elas chegam.
 */
export async function createPortal(canvas: HTMLCanvasElement) {
  // Quem termina de compilar deixa o próprio programa em uso: é a hora de guardar qual é.
  const current = () => canvas.getContext("webgl")?.getParameter(WebGLRenderingContext.CURRENT_PROGRAM) as WebGLProgram | null;
  const [raceProgram, portal] = await Promise.all([
    createRace(canvas).then((race) => race && current()),
    createPixels(canvas, FRAGMENT).then((pixels) => pixels && { ...pixels, program: current() }),
  ]);
  if (!raceProgram || !portal?.program) {
    return null;
  }
  const { gl, program, draw: paint } = portal;
  const locate = (from: WebGLProgram, names: readonly string[]) => Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(from, name)]));
  const race = locate(raceProgram, RACE_UNIFORMS);
  const u = locate(program, UNIFORMS);
  const set1 = (name: string, value: number) => gl.uniform1f(u[name] ?? null, value);
  const set2 = (name: string, x: number, y: number) => gl.uniform2f(u[name] ?? null, x, y);

  const texture = (unit: number, filter: number) => {
    const made = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return made;
  };
  const picture = texture(0, gl.LINEAR);
  texture(1, gl.NEAREST);
  const target = gl.createFramebuffer();
  const frames = new Uint8Array(SLOTS * 2);
  let scale = 1;

  return {
    resize(width: number, height: number, nextScale: number) {
      scale = nextScale;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
    },
    /** Falso quando a placa derrubou o desenho: a página volta para o anel parado. */
    draw({ x, y, radius, tilt, floor, mirror, open, gas, camera, pointer, time, race: state, racePixels, slots, head, typical }: PortalFrame) {
      if (gl.isContextLost()) {
        return false;
      }
      const { width, height } = canvas;
      const [cx, cy, r] = [x * scale, height - y * scale, radius * scale];
      const [camX, camY, camH] = [camera.x * scale, height - camera.y * scale, camera.height * scale];

      // Só o pedaço da pista que cabe na boca do anel, na resolução em que ele aparece.
      const reach = Math.max(camX - Math.max(0, cx - r * 1.12), Math.min(width, cx + r * 1.12) - camX);
      const shrink = Math.min(1, height / camH, width / (reach * 2 + 4), Math.sqrt(racePixels / (reach * 2 * camH)));
      const gameH = Math.floor(camH * shrink);
      const gameW = Math.ceil(reach * 2 * shrink) + 2;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, gameW, gameH);
      gl.useProgram(raceProgram);
      gl.uniform2f(race.uRes ?? null, gameW, gameH);
      gl.uniform1f(race.uTime ?? null, state.distance % 5400);
      gl.uniform1f(race.uShip ?? null, state.ship);
      gl.uniform1f(race.uCurve ?? null, state.curve);
      gl.uniform1f(race.uBoost ?? null, state.boost);
      gl.uniform1f(race.uLife ?? null, 1);
      paint();

      for (let i = 0; i < SLOTS; i++) {
        const ratio = (slots[i] || typical) / typical;
        frames[i * 2] = Math.min(255, ratio * 51);
        frames[i * 2 + 1] = Math.min(255, Math.max(0, (ratio - 1.6) / 1.2) * 255);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, SLOTS, 1, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, frames);
      gl.uniform1i(u.uRace ?? null, 0);
      gl.uniform1i(u.uFrames ?? null, 1);
      set2("uCenter", cx, cy);
      set2("uTilt", ...tilt);
      set2("uCam", camX, camY);
      set2("uGame", gameW, gameH);
      set2("uTexture", width, height);
      set1("uHeight", height);
      set1("uR", r);
      set1("uTime", time % 3600);
      set1("uHead", head);
      set1("uFloor", height - floor * scale);
      set1("uMirror", mirror);
      set1("uOpen", open);
      set1("uCamH", camH);
      set1("uGas", gas);
      gl.uniform3f(u.uPointer ?? null, pointer[0] * scale, height - pointer[1] * scale, pointer[2]);
      paint();
      return true;
    },
  };
}
