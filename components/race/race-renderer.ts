import { createPixels } from "@/components/motion/gl";

/**
 * A pista do "jogo": tudo calculado por pixel, sem malha nem textura. Os prédios são caixas de verdade, achadas quarteirão
 * por quarteirão ao longo do raio, e somem numa névoa que tem a cor do horizonte. O asfalto molhado repete a mesma conta com
 * o raio espelhado, por isso reflete a cidade.
 */
const FRAGMENT = `precision highp float;
uniform vec2 uRes;
uniform float uTime,uShip,uCurve,uBoost,uLife;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),f.x),f.y);}
const vec3 BLUE=vec3(.20,.56,1.),VIOLET=vec3(.42,.27,1.),CORE=vec3(.82,.93,1.),WARM=vec3(1.,.58,.30);
const float ROW=17.;
float bend(float z){return uCurve*z*z*.0011;}
// cor do ar: clara no fim da pista, escura para cima e para os lados
vec3 haze(vec3 rd){
  float y=max(rd.y,0.),x=rd.x*rd.x;
  vec3 c=mix(vec3(.15,.10,.50),vec3(.012,.013,.050),smoothstep(0.,.42,y));
  c+=vec3(.20,.22,.74)*exp(-y*9.)*exp(-x*1.6)*.75;
  c+=vec3(.66,.66,1.)*exp(-y*20.)*exp(-x*11.)*1.25;
  return c;
}
vec3 facade(vec3 p,vec3 n,float id,float high,float t,vec2 edge){
  float u=n.x!=0.?p.z:p.x;
  vec2 w=vec2(u*1.9,p.y*1.25);vec2 cell=floor(w),g=fract(w);
  float kind=hash(id+4.);
  float lit=step(kind>.62?.55:.80,hash2(cell+id));
  float aa=clamp(1.45-t*.024,0.,1.);
  float pane=smoothstep(.10,.20,g.x)*smoothstep(.90,.80,g.x)*smoothstep(.22,.34,g.y)*smoothstep(.84,.72,g.y);
  // prédio de escritório: andares inteiros acesos em faixa
  if(kind>.62){lit=step(.70,hash(cell.y+id*3.));pane=smoothstep(.34,.44,g.y)*smoothstep(.80,.70,g.y)*(.75+.25*step(.08,g.x));}
  vec3 tint=mix(mix(VIOLET,BLUE,hash(id+1.)),mix(WARM,CORE,hash(id+6.)),step(.80,hash2(cell+id+9.)));
  vec3 c=vec3(.010,.010,.034)+vec3(.018,.018,.075)*(n.z>0.?.35:1.);
  c+=tint*lit*mix(.16,pane,aa)*(.25+.95*hash2(cell*1.7+id));
  // quinas e topo pegam a luz do horizonte
  float px=.05+t*.0016;
  float corner=exp(-min(edge.x,edge.y)/px);
  c+=mix(VIOLET,CORE,.35)*corner*.55;
  // letreiro vertical em alguns
  float sign_=step(.84,hash(id+11.))*step(p.y,high*.88)*step(high*.30,p.y)*smoothstep(.16+px,.10,abs(edge.x-.9));
  c+=mix(VIOLET,BLUE,step(.5,hash(id+12.)))*sign_*2.4+mix(VIOLET,BLUE,step(.5,hash(id+12.)))*step(.84,hash(id+11.))*exp(-abs(edge.x-.9)*1.1)*step(p.y,high*.88)*.16;
  c+=vec3(.15,.13,.62)*exp(-p.y*.34)*.42;
  return c;
}
// Caixa de base no chão. Devolve a distância (ou -1) e, em n, a face atingida.
float box(vec3 ro,vec3 inv,vec3 lo,vec3 hi,out vec3 n){
  vec3 a=(lo-ro)*inv,b=(hi-ro)*inv;vec3 near=min(a,b),far=max(a,b);
  float t=max(max(near.x,near.y),near.z);
  n=vec3(0.);
  if(t<.0||t>min(min(far.x,far.y),far.z))return -1.;
  n=t==near.x?vec3(1.,0.,0.):t==near.y?vec3(0.,1.,0.):vec3(0.,0.,1.);
  return t;
}
vec4 city(vec3 ro,vec3 rd,int rows){
  if(rd.y>.62)return vec4(0.);
  vec3 inv=1./(rd+vec3(1e-5));
  float base=floor(uTime/ROW);float off=uTime-base*ROW;
  for(int i=0;i<11;i++){
    if(i>=rows)break;
    float row=base+float(i)+1.;float z0=(float(i)+1.)*ROW-off;float z1=z0+ROW;
    float t0=z0/-rd.z,t1=z1/-rd.z;
    if(ro.y+rd.y*t0>62.)break;
    float shift=bend(z0+ROW*.5);
    float xa=ro.x+rd.x*t0-shift,xb=ro.x+rd.x*t1-shift;
    float side=xb<0.?-1.:1.;
    // duas fileiras de prédios de cada lado: a da calçada e a de trás
    float ca=clamp(floor((abs(xa)-9.)/15.),0.,3.),cb=clamp(floor((abs(xb)-9.)/15.),0.,3.);
    for(int k=0;k<2;k++){
      float col=k==0?ca:cb;
      if(k==1&&ca==cb)break;
      float id=row*7.13+col*31.7+side*3.1;
      float r=hash(id),r2=hash(id+2.);
      float high=(6.+20.*r*r+col*6.)*(r2>.86?2.1:1.);
      float hw=4.4+2.2*hash(id+3.),hd=4.8+2.6*r2;
      float cx=side*(9.+col*15.+7.5)+shift;float cz=-(z0+ROW*.5);
      vec3 n;vec3 lo=vec3(cx-hw,-.1,cz-hd),hi=vec3(cx+hw,high,cz+hd);
      float t=box(ro,inv,lo,hi,n);
      // torre recuada em cima da base
      if(t<0.&&r2>.42){
        float up=high*1.55;lo=vec3(cx-hw*.58,high-.1,cz-hd*.58);hi=vec3(cx+hw*.58,up,cz+hd*.58);
        t=box(ro,inv,lo,hi,n);high=up;
        if(t<0.&&r2>.70){lo=vec3(cx-.12,up-.1,cz-.12);hi=vec3(cx+.12,up*1.22,cz+.12);t=box(ro,inv,lo,hi,n);if(t>0.)return vec4(mix(haze(rd),vec3(.05,.05,.16)+vec3(1.,.25,.4)*step(up*1.2,ro.y+rd.y*t)*2.,exp(-t*.012)),t);}
      }
      if(t>0.){
        vec3 p=ro+rd*t;
        vec2 e=n.y>0.?vec2(9.):vec2(n.x!=0.?min(p.z-lo.z,hi.z-p.z):min(p.x-lo.x,hi.x-p.x),hi.y-p.y);
        vec3 q=p;q.z-=uTime;q.x-=shift;
        vec3 c=n.y>0.?vec3(.03,.03,.10):facade(q,n,id,high,t,e);
        float fog=1.-exp(-t*.0125-t*t*.00004);
        fog=mix(fog,1.,exp(-p.y*.30)*.34*smoothstep(26.,90.,t));
        return vec4(mix(c,haze(rd),fog),t);
      }
    }
  }
  return vec4(0.);
}
vec3 gates(vec3 ro,vec3 rd,float stop){
  vec3 sum=vec3(0.);
  float gap=52.;float first=gap-mod(uTime,gap);
  for(int i=0;i<4;i++){
    float dz=first+float(i)*gap;float t=dz/-rd.z;
    if(stop>0.&&t>stop)break;
    vec3 p=ro+rd*t;p.x-=bend(dz);p.y-=1.4;
    float r=length(p.xy),px=dz*.0022;
    float index=floor((uTime+dz)/gap+.5);
    float a=atan(p.y,p.x)/6.2831853;
    float s=fract(a*72.+.5)-.5;
    float tick=smoothstep(.30,.20,abs(s))*mix(1.,.62,clamp(px*14.,0.,1.));
    float band=smoothstep(5.5-px,5.55,r)*smoothstep(6.1+px,6.05,r);
    float rim=exp(-abs(r-5.4)/(.025+px));
    vec3 tint=mix(BLUE,VIOLET,step(.5,fract(index*.5)));
    sum+=(tint*band*tick*1.5+mix(tint,CORE,.6)*rim+tint*.05/(.12+abs(r-5.7)*.6))*exp(-dz*.011);
  }
  return sum;
}
vec3 sky(vec3 rd){
  float y=max(rd.y,0.);
  vec3 c=haze(rd);
  float cloud=soft(vec2(rd.x*3.2+uTime*.0004,y*15.))*.6+soft(vec2(rd.x*7.,y*34.))*.4;
  c+=vec3(.20,.14,.62)*smoothstep(.48,.86,cloud)*smoothstep(.03,.12,y)*smoothstep(.62,.18,y)*.42;
  // cidade lá no fundo, só a silhueta
  float ang=rd.x/-rd.z;
  for(int i=0;i<2;i++){float k=i==0?34.:19.;float id=floor(ang*k+float(i)*7.+uCurve*1.5);float h=(.03+.12*hash(id+float(i)*50.)*hash(id*1.3))*(i==0?1.:1.35);
    c=mix(c,haze(vec3(rd.x,.05,rd.z))*(i==0?.80:.58),smoothstep(h+.002,h-.002,y)*smoothstep(.95,.5,abs(ang))*smoothstep(.06,.20,abs(ang)));}
  vec2 g=rd.xy/-rd.z*150.;float st=hash2(floor(g));
  c+=step(.9965,st)*smoothstep(.34,.05,length(fract(g)-.5))*smoothstep(.12,.36,y)*.8;
  return c;
}
// trilho de luz dos dois lados da pista, com pulsos correndo
vec3 rails(vec3 ro,vec3 rd,float stop){
  vec3 sum=vec3(0.);
  for(int i=0;i<2;i++){
    float s=i==0?-1.:1.;float wall=s*6.3;
    float t=(wall-ro.x)/rd.x;
    for(int k=0;k<2;k++)t=(wall+bend(max(t,0.)*-rd.z)-ro.x)/rd.x;
    if(t<0.||t>190.||(stop>0.&&t>stop))continue;
    float dz=t*-rd.z,y=ro.y+rd.y*t,px=.010+t*.0017;
    float z=dz+uTime;
    float run=fract(z/46.-uTime*.021*s);
    float pulse=smoothstep(.0,.30,run)*smoothstep(.42,.36,run);
    vec3 tint=s<0.?VIOLET:BLUE;
    float line=exp(-abs(y-.78)/px),line2=exp(-abs(y-.42)/px);
    float post=smoothstep(.06+px*.3,.03,abs(fract(z/8.)-.5)*8.*.12)*step(y,.78)*step(0.,y);
    sum+=(tint*(line*.75+line2*.35)+mix(tint,CORE,.75)*(line+line2*.6)*pulse*2.1+tint*pulse*exp(-abs(y-.6)*2.6)*.16+tint*post*.10)*exp(-t*.010);
  }
  return sum;
}
vec3 world(vec3 ro,vec3 rd,int rows){
  vec4 c=city(ro,rd,rows);
  vec3 col=c.a>0.?c.rgb:sky(rd);
  return col+gates(ro,rd,c.a);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  uv.x-=uShip*.02;
  vec3 ro=vec3(uShip*.55,1.75,0.);
  float roll=-uShip*.035-uCurve*.05;uv=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*uv;
  vec3 rd=normalize(vec3(uv.x,uv.y+.045,-.86+uBoost*.16));
  vec3 c;
  if(rd.y<-.0008){
    float t=-ro.y/rd.y;vec3 p=ro+rd*t;float dz=-p.z;float x=p.x-bend(dz);float z=dz+uTime;
    float px=t*.0016;float fog=exp(-t*.014);
    float half_=5.6;
    float inside=smoothstep(half_+px,half_-px,abs(x));
    float grain=hash2(floor(vec2(x*30.,z*11.)))*exp(-t*.10);
    // poças: espelho liso; o resto do asfalto espalha a luz para baixo
    float pool=smoothstep(.46,.66,soft(vec2(x*.55,z*.11))*.65+soft(vec2(x*1.7+4.,z*.33))*.35);
    float jitter=hash2(gl_FragCoord.xy+fract(uTime)*71.)-.5;
    vec3 rr=rd;rr.y=abs(rd.y)*(1.+jitter*mix(.75,.08,pool))+.002+abs(jitter)*mix(.05,.0,pool);
    rr.x+=(grain-.5)*mix(.05,.008,pool)+sin(z*2.1+x*3.)*.004;
    vec3 mirror=world(vec3(p.x,.02,0.),normalize(rr),6);
    float fres=.12+.78*pow(1.-max(-rd.y,0.),6.);
    vec3 road=vec3(.014,.014,.036)+grain*.016;
    road+=mirror*fres*mix(.62,1.35,pool);
    float dash=step(fract(z/9.),.40)*smoothstep(.075+px,.055,abs(abs(x)-1.87));
    road+=CORE*dash*.42*fog;
    float edge=exp(-abs(abs(x)-half_+.25)/(.035+px*1.2));
    road+=mix(BLUE,CORE,.35)*edge*.95*exp(-t*.010);
    // o trilho aceso derrama cor no asfalto
    road+=(x<0.?VIOLET:BLUE)*exp(-abs(abs(x)-half_)*1.5)*.20*fog;
    vec3 off=vec3(.010,.009,.030)+mirror*.16;
    c=mix(off,road,inside);
    vec2 e=vec2(abs(p.x-uShip*1.02)-.62,dz-3.2);
    c+=BLUE*exp(-e.x*e.x*3.4-e.y*e.y*.6)*.5*(1.+uBoost);
    c=mix(haze(vec3(rd.x,0.,rd.z)),c,mix(.18,1.,fog));
    c+=rails(ro,rd,t);
  }else c=world(ro,rd,11)+rails(ro,rd,0.);
  // riscos de velocidade, só na borda da visão
  float ang=atan(uv.y+.045,uv.x),rad=length(vec2(uv.x,uv.y+.045));
  float lane=floor(ang*46.);float speed=fract(hash(lane)*7.+uTime*.055*(1.+hash(lane+9.)));
  float streak=step(.80,hash(lane+2.))*smoothstep(.07,0.,abs(rad-speed*1.6-.25))*smoothstep(.5,.2,abs(fract(ang*46.)-.5));
  c+=mix(BLUE,CORE,hash(lane+4.))*streak*smoothstep(.42,1.,rad)*uBoost*1.2;
  c*=1.-.30*dot(uv,uv);
  c=1.-exp(-c*1.55);
  // com o PC pesado, a cor e a luz vão embora
  c=mix(vec3(dot(c,vec3(.25,.45,.30)))*vec3(.42,.43,.56),c,uLife);
  c+=(hash2(gl_FragCoord.xy+fract(uTime))-.5)*.014;
  gl_FragColor=vec4(pow(max(c,0.),vec3(.90)),1.);
}`;

export type RaceState = {
  /** Metros percorridos. */
  distance: number;
  /** Posição da nave na pista, de -1 a 1. */
  ship: number;
  curve: number;
  boost: number;
  /** 1 com o PC livre; perto de 0, a imagem apaga. */
  life?: number;
};

export type RaceRenderer = NonNullable<Awaited<ReturnType<typeof createRace>>>;

export async function createRace(canvas: HTMLCanvasElement) {
  const pixels = await createPixels(canvas, FRAGMENT);
  if (!pixels) {
    return null;
  }
  const { gl, uniform, resize } = pixels;
  const u = { res: uniform("uRes"), time: uniform("uTime"), ship: uniform("uShip"), curve: uniform("uCurve"), boost: uniform("uBoost"), life: uniform("uLife") };
  return {
    resize,
    draw({ distance, ship, curve, boost, life = 1 }: RaceState) {
      gl.uniform2f(u.res, canvas.width, canvas.height);
      // Volta a cada 5.400 m para o número não crescer até perder precisão.
      gl.uniform1f(u.time, distance % 5400);
      gl.uniform1f(u.ship, ship);
      gl.uniform1f(u.curve, curve);
      gl.uniform1f(u.boost, boost);
      gl.uniform1f(u.life, life);
      pixels.draw();
    },
  };
}
