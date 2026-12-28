import { SLOTS } from "./frame-meter";

/** O que muda a cada frame no desenho do anel. */
export type BurnerState = {
  slots: Float32Array;
  head: number;
  typical: number;
  /** Segundos, para o tremular das chamas. */
  time: number;
  /** 0 a 1: abre o gás (rolagem da página). */
  pressure: number;
  /** Vento do ponteiro, em raios do anel. */
  wind: [number, number];
  /** Ponteiro em raios do anel (centro = 0,0) e quanto ele aquece as chamas por perto (0 a 1). */
  pointer: [number, number, number];
};

export type BurnerRenderer = {
  /** Lado do canvas em pixels de verdade. */
  resize: (size: number) => void;
  draw: (state: BurnerState) => void;
};

/** Raio do anel em relação ao lado do canvas: sobra espaço em volta para a chama de um engasgo. */
export const RING_RADIUS = 0.29;

const VERTEX = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

/**
 * Cada pixel descobre de que chama faz parte (pelo ângulo) e lê o frametime dela numa textura de 180 × 1. Frame no tempo
 * queima azul com ponta violeta; frame atrasado cresce e fica amarelo, como a chama de uma queima incompleta.
 */
const FRAGMENT = `precision highp float;
uniform float uSize,uTime,uHead,uPressure;
uniform vec2 uWind;
uniform vec3 uPointer;
uniform sampler2D uFrames;
const float N=${SLOTS}.;
const float TAU=6.2831853;

float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// Ruído que fecha a volta: a coluna K é igual à coluna 0.
float noise(float x,float y,float k){
  vec2 i=vec2(floor(x),floor(y)),f=vec2(fract(x),fract(y));
  f=f*f*(3.-2.*f);
  float x0=mod(i.x,k),x1=mod(i.x+1.,k);
  return mix(mix(hash(vec2(x0,i.y)),hash(vec2(x1,i.y)),f.x),mix(hash(vec2(x0,i.y+1.)),hash(vec2(x1,i.y+1.)),f.x),f.y);
}
vec2 frame(float i){return texture2D(uFrames,vec2((mod(i,N)+.5)/N,.5)).ra;}

void main(){
  vec2 p=(gl_FragCoord.xy/uSize-.5)/${RING_RADIUS.toFixed(3)};
  float r=length(p);
  if(r<.72||r>1.72){gl_FragColor=vec4(0.);return;}
  vec2 dir=p/r;
  float h=r-1.;
  float up=max(h,0.);
  float turn=atan(p.x,p.y)/TAU;
  float sway=(noise(turn*24.+48.,uTime*.9-up*3.,24.)-.5)*.035;
  float a=fract(turn-(dot(uWind,vec2(dir.y,-dir.x))*.5+sway)*up);
  float s=a*N,i=floor(s),f=s-i-.5;

  vec2 mid=frame(i);
  vec2 side=frame(i+(f>0.?1.:-1.));
  vec2 soft=mix(mid,side,abs(f)*.8);
  float age=mod(uHead-1.-i+N,N)/N;
  float fresh=exp(-age*26.);

  float lick=noise(a*90.,up*5.-uTime*3.2,90.)*.65+noise(a*180.,up*11.-uTime*5.,180.)*.35;
  float near=exp(-dot(p-uPointer.xy,p-uPointer.xy)*7.)*uPointer.z;
  float gas=.2*(1.+uPressure*.8)*(.62+.6*lick)*(1.+near*1.1)*(1.+fresh*.35);
  float len=min(gas*(.25+.75*soft.x*5.),.66);
  float q=clamp(up/max(len,.001),0.,1.);

  float width=mix(.47,.1,sqrt(q));
  float jet=(1.-smoothstep(width*.45,width+.12,abs(f)))*pow(1.-q,.75)*step(0.,h);
  float veil=exp(-up/max(len*.42,.001))*.5*step(0.,h);
  float throat=exp(min(h,0.)*22.)*.3*step(h,0.);
  float lit=step(.001,mid.x);
  float glow=(jet*1.15+veil+throat)*mix(1.,.62,smoothstep(0.,.85,age))*lit;

  vec3 clean=mix(mix(vec3(.80,.93,1.),vec3(.27,.60,1.),smoothstep(0.,.26,q)),vec3(.47,.37,1.),smoothstep(.2,.8,q));
  vec3 rich=mix(vec3(1.,.95,.78),vec3(1.,.60,.12),smoothstep(0.,.55,q));
  vec3 color=mix(clean,rich,max(mid.y,soft.y*.9))*glow;
  color+=vec3(.62,.76,1.)*exp(-abs(h)*uSize*${RING_RADIUS.toFixed(3)}*.7)*.5;
  float alpha=clamp(max(color.r,max(color.g,color.b)),0.,1.);
  gl_FragColor=vec4(min(color,vec3(1.)),alpha);
}`;

/** Quanto um frame passou do típico: 0 no tempo, 1 engasgo claro. */
function lateness(ms: number, typical: number) {
  return Math.min(1, Math.max(0, (ms / typical - 1.6) / 1.2));
}

function createWebGl(canvas: HTMLCanvasElement): BurnerRenderer | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) {
    return null;
  }

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    return null;
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ] as const) {
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  }

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    size: uniform("uSize"),
    time: uniform("uTime"),
    head: uniform("uHead"),
    pressure: uniform("uPressure"),
    wind: uniform("uWind"),
    pointer: uniform("uPointer"),
  };
  /** Por chama: tamanho (1/5 = frame típico) e atraso. */
  const pixels = new Uint8Array(SLOTS * 2);

  return {
    resize(size) {
      canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
    },
    draw({ slots, head, typical, time, pressure, wind, pointer }) {
      for (let i = 0; i < SLOTS; i++) {
        const ms = slots[i] ?? 0;
        pixels[i * 2] = Math.min(255, (ms / typical) * 51);
        pixels[i * 2 + 1] = lateness(ms, typical) * 255;
      }
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, SLOTS, 1, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, pixels);
      gl.uniform1f(u.size, canvas.width);
      gl.uniform1f(u.time, time);
      gl.uniform1f(u.head, head);
      gl.uniform1f(u.pressure, pressure);
      gl.uniform2f(u.wind, wind[0], wind[1]);
      gl.uniform3f(u.pointer, pointer[0], pointer[1], pointer[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** Sem placa de vídeo no navegador: os mesmos frames em traços, sem fogo. */
function createCanvas2d(canvas: HTMLCanvasElement): BurnerRenderer | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  return {
    resize(size) {
      canvas.width = canvas.height = size;
    },
    draw({ slots, typical, pressure }) {
      const { width } = canvas;
      const radius = width * RING_RADIUS;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, width);
      ctx.translate(width / 2, width / 2);
      ctx.lineWidth = ((radius * Math.PI * 2) / SLOTS) * 0.5;
      ctx.lineCap = "round";
      const blue = ctx.createRadialGradient(0, 0, radius, 0, 0, radius * 1.3);
      blue.addColorStop(0, "#cbe9ff");
      blue.addColorStop(0.35, "#63b3ff");
      blue.addColorStop(1, "#7c6cff");
      for (let i = 0; i < SLOTS; i++) {
        const ms = slots[i] ?? 0;
        if (ms > 0) {
          const length = Math.min(0.66, 0.2 * (1 + pressure * 0.8) * (0.25 + 0.75 * (ms / typical)));
          const angle = ((i + 0.5) / SLOTS) * Math.PI * 2 - Math.PI / 2;
          ctx.strokeStyle = lateness(ms, typical) > 0.4 ? "#ffbd4a" : blue;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
          ctx.lineTo(Math.cos(angle) * radius * (1 + length), Math.sin(angle) * radius * (1 + length));
          ctx.stroke();
        }
      }
    },
  };
}

export function createBurner(canvas: HTMLCanvasElement): BurnerRenderer | null {
  return createWebGl(canvas) ?? createCanvas2d(canvas);
}
