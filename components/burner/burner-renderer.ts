import { createPixels } from "@/components/motion/gl";

import { SLOTS } from "./frame-meter";

/** Onde o queimador está no canvas, em pixels CSS a partir do canto de cima à esquerda. */
export type BurnerShape = {
  /** Ponto do meio da linha de chamas: o alto do anel, ou o centro da linha reta. */
  x: number;
  y: number;
  /** 1 = anel fechado, 0 = linha reta. */
  bend: number;
  /** Comprimento da linha de chamas. */
  length: number;
  /** Tamanho de referência das chamas (o raio, quando é anel). */
  unit: number;
};

export type BurnerState = {
  slots: Float32Array;
  head: number;
  typical: number;
  /** Segundos, para o tremular das chamas. */
  time: number;
  /** 0 a 1: abre o gás. */
  pressure: number;
  /** Ponteiro em pixels CSS e quanto ele aquece as chamas por perto (0 a 1). */
  pointer: [number, number, number];
  shape: BurnerShape;
};

export type BurnerRenderer = {
  resize: (width: number, height: number, scale: number) => void;
  draw: (state: BurnerState) => void;
};

/** Reta demais, a curva vira um círculo gigante e a conta perde precisão: daqui para baixo já parece uma linha. */
const MIN_BEND = 0.0015;

/**
 * Cada pixel acha o ponto mais perto da linha de chamas (um arco que vai do anel fechado à reta) e lê o frametime daquela
 * chama numa textura de 180 × 1. Frame no tempo queima azul com ponta violeta; frame atrasado cresce e fica amarelo.
 */
const FRAGMENT = `precision highp float;
uniform vec2 uRes,uAnchor;
uniform float uTime,uHead,uPressure,uBend,uLength,uUnit;
uniform vec3 uPointer;
uniform sampler2D uFrames;
const float N=${SLOTS}.;
const float TAU=6.2831853;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(float x,float y,float k){
  vec2 i=vec2(floor(x),floor(y)),f=vec2(fract(x),fract(y));f=f*f*(3.-2.*f);
  float x0=mod(i.x,k),x1=mod(i.x+1.,k);
  return mix(mix(hash(vec2(x0,i.y)),hash(vec2(x1,i.y)),f.x),mix(hash(vec2(x0,i.y+1.)),hash(vec2(x1,i.y+1.)),f.x),f.y);
}
vec2 frame(float i){return texture2D(uFrames,vec2((mod(i,N)+.5)/N,.5)).ra;}
void main(){
  vec2 d=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uAnchor;d.y=-d.y;
  float R=uLength/(TAU*uBend);
  float r=length(vec2(d.x,d.y+R));
  float hpx=(d.x*d.x+d.y*d.y+2.*d.y*R)/(r+R);
  float h=hpx/uUnit;
  if(h<-.3||h>.95){gl_FragColor=vec4(0.);return;}
  float up=max(h,0.);
  float turn=atan(d.x,d.y+R)*R/uLength+.5;
  if(turn<0.||turn>1.){gl_FragColor=vec4(0.);return;}
  float sway=(noise(turn*24.,uTime*.9-up*3.,24.)-.5)*.035;
  float a=fract(turn+sway*up);
  float s=a*N,i=floor(s),f=s-i-.5;
  vec2 mid=frame(i),side=frame(i+(f>0.?1.:-1.)),soft=mix(mid,side,abs(f)*.8);
  float age=mod(uHead-1.-i+N,N)/N,fresh=exp(-age*26.);
  float lick=noise(a*90.,up*5.-uTime*3.2,90.)*.65+noise(a*180.,up*11.-uTime*5.,180.)*.35;
  vec2 q0=(gl_FragCoord.xy-vec2(uPointer.x,uRes.y-uPointer.y))/uUnit;
  float near=exp(-dot(q0,q0)*7.)*uPointer.z;
  float gas=.2*(1.+uPressure*.9)*(.62+.6*lick)*(1.+near*1.1)*(1.+fresh*.35);
  float len=min(gas*(.25+.75*soft.x*5.),.9);
  float q=clamp(up/max(len,.001),0.,1.);
  float width=mix(.47,.1,sqrt(q));
  float jet=(1.-smoothstep(width*.45,width+.12,abs(f)))*pow(1.-q,.75)*step(0.,h);
  float veil=exp(-up/max(len*.42,.001))*.5*step(0.,h);
  float throat=exp(min(h,0.)*22.)*.3*step(h,0.);
  float ends=smoothstep(0.,.06*(1.-uBend),min(turn,1.-turn)+step(.999,uBend));
  float glow=(jet*1.15+veil+throat)*mix(1.,.62,smoothstep(0.,.85,age))*step(.001,mid.x)*ends;
  vec3 clean=mix(mix(vec3(.80,.93,1.),vec3(.27,.60,1.),smoothstep(0.,.26,q)),vec3(.47,.37,1.),smoothstep(.2,.8,q));
  vec3 rich=mix(vec3(1.,.95,.78),vec3(1.,.60,.12),smoothstep(0.,.55,q));
  vec3 color=mix(clean,rich,max(mid.y,soft.y*.9))*glow;
  color+=vec3(.62,.76,1.)*exp(-abs(hpx)*.7)*.5*ends;
  float alpha=clamp(max(color.r,max(color.g,color.b)),0.,1.);
  gl_FragColor=vec4(min(color,vec3(1.)),alpha);
}`;

/** Quanto um frame passou do típico: 0 no tempo, 1 engasgo claro. */
const lateness = (ms: number, typical: number) => Math.min(1, Math.max(0, (ms / typical - 1.6) / 1.2));

async function createWebGl(canvas: HTMLCanvasElement): Promise<BurnerRenderer | null> {
  const pixels = await createPixels(canvas, FRAGMENT);
  if (!pixels) {
    return null;
  }
  const { gl, uniform } = pixels;
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, name, gl.NEAREST);
  }
  for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
  }
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const u = {
    res: uniform("uRes"),
    anchor: uniform("uAnchor"),
    time: uniform("uTime"),
    head: uniform("uHead"),
    pressure: uniform("uPressure"),
    bend: uniform("uBend"),
    length: uniform("uLength"),
    unit: uniform("uUnit"),
    pointer: uniform("uPointer"),
  };
  /** Por chama: tamanho (1/5 = frame típico) e atraso. */
  const frames = new Uint8Array(SLOTS * 2);
  let scale = 1;

  return {
    resize(width, height, nextScale) {
      scale = nextScale;
      pixels.resize(Math.round(width * scale), Math.round(height * scale));
    },
    draw({ slots, head, typical, time, pressure, pointer, shape }) {
      for (let i = 0; i < SLOTS; i++) {
        const ms = slots[i] ?? 0;
        frames[i * 2] = Math.min(255, (ms / typical) * 51);
        frames[i * 2 + 1] = lateness(ms, typical) * 255;
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, SLOTS, 1, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, frames);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform2f(u.anchor, shape.x * scale, shape.y * scale);
      gl.uniform1f(u.time, time);
      gl.uniform1f(u.head, head);
      gl.uniform1f(u.pressure, pressure);
      gl.uniform1f(u.bend, Math.max(MIN_BEND, shape.bend));
      gl.uniform1f(u.length, shape.length * scale);
      gl.uniform1f(u.unit, shape.unit * scale);
      gl.uniform3f(u.pointer, pointer[0] * scale, pointer[1] * scale, pointer[2]);
      pixels.draw();
    },
  };
}

/** Sem placa de vídeo no navegador: os mesmos frames em traços, sem fogo. */
function createCanvas2d(canvas: HTMLCanvasElement): BurnerRenderer | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  let scale = 1;
  return {
    resize(width, height, nextScale) {
      scale = nextScale;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    },
    draw({ slots, typical, pressure, shape }) {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const radius = shape.length / (Math.PI * 2 * Math.max(MIN_BEND, shape.bend));
      ctx.lineWidth = (shape.length / SLOTS) * 0.5;
      for (let i = 0; i < SLOTS; i++) {
        const ms = slots[i] ?? 0;
        if (ms > 0) {
          const height = Math.min(0.9, 0.2 * (1 + pressure * 0.9) * (0.25 + 0.75 * (ms / typical))) * shape.unit;
          const angle = (((i + 0.5) / SLOTS - 0.5) * shape.length) / radius;
          const at = (r: number) => [shape.x + Math.sin(angle) * r, shape.y + radius - Math.cos(angle) * r] as const;
          ctx.strokeStyle = lateness(ms, typical) > 0.4 ? "#ffbd4a" : "#63b3ff";
          ctx.beginPath();
          ctx.moveTo(...at(radius));
          ctx.lineTo(...at(radius + height));
          ctx.stroke();
        }
      }
    },
  };
}

export async function createBurner(canvas: HTMLCanvasElement) {
  return (await createWebGl(canvas)) ?? createCanvas2d(canvas);
}
