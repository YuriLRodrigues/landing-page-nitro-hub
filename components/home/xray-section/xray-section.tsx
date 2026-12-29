"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { phase, prefersStill, useBox, useScene, useVisibleLoop } from "@/components/motion/use-scene";
import { Container } from "@/components/ui/container";
import { Photo } from "@/components/ui/photo";

import heatSmall from "@/assets/pc-calor-p.webp";
import heat from "@/assets/pc-calor.webp";
import pcSmall from "@/assets/pc-p.webp";
import pc from "@/assets/pc.webp";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

/** Itens de um check-up de exemplo. A nota é a do app para esse resultado. */
const ITEMS = [
  { name: "Espaço em disco", detail: "C: com 212 GB livres", ok: true },
  { name: "Saúde dos SSDs", detail: "S.M.A.R.T. sem avisos", ok: true },
  { name: "Driver de vídeo", detail: "Saiu uma versão mais nova", ok: false },
  { name: "Inicialização", detail: "9 programas abrem com o Windows", ok: false },
  { name: "Ponto de restauração", detail: "Criado há 3 dias", ok: true },
];
const SCORE = 82;

/** Peças da imagem, com leituras de exemplo. `at`: a peça, em % da imagem; `tag`: onde a etiqueta fica, a partir dela. */
const PARTS = [
  { name: "Processador", value: "71 °C", detail: "41% de uso, 88 W", at: [33, 25], tag: "top-10 left-14 sm:left-24" },
  { name: "Placa de vídeo", value: "64 °C", detail: "97% de uso, 182 W", at: [46, 79], tag: "bottom-14 left-6 sm:left-28" },
  { name: "Memória", value: "14,2 GB", detail: "de 32 GB em uso", at: [52, 26], tag: "top-16 left-8 sm:top-6 sm:left-28" },
] as const;

const RATIO = 2000 / 1180;

/** O PC por dentro, com uma lente de calor que segue o ponteiro, e o check-up conferindo item por item. */
export function XraySection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const box = useBox(imageRef);
  const lens = useRef<{ x: number; y: number }>({ x: PARTS[1].at[0], y: PARTS[1].at[1] });
  const [part, setPart] = useState<number>(PARTS.length);
  const [checked, setChecked] = useState(ITEMS.length);
  const [score, setScore] = useState(SCORE);

  useScene(trackRef, (p) => {
    const stage = stageRef.current;
    const image = imageRef.current;
    if (!stage || !image) {
      return;
    }
    // A foto cresce de uma janela até ocupar a tela.
    const open = phase(p, 0, 0.3);
    const inset = 1 - open;
    stage.style.clipPath = `inset(${inset * 44}% ${inset * 7}% ${inset * 5}% ${inset * 7}% round ${inset * 2.25}rem)`;

    // O título dá lugar à foto.
    const away = phase(p, 0.03, 0.13);
    stage.parentElement?.style.setProperty("--title", `${1 - away}`);
    stage.parentElement?.style.setProperty("--away", `${away * -3}rem`);

    const step = p < 0.32 ? 0 : p < 0.54 ? 1 : p < 0.76 ? 2 : 3;
    setPart(step);

    // Onde a foto não cabe (celular), a câmera anda de peça em peça.
    const spare = Math.max(0, box.current.width - box.current.stageWidth) / 2;
    const stops = PARTS.map(({ at }) => Math.min(spare, Math.max(-spare, (0.5 - (at[0] + 5) / 100) * box.current.width)));
    const [cpu = 0, gpu = 0, ram = 0] = stops;
    const x = cpu + (gpu - cpu) * phase(p, 0.46, 0.6) + (ram - gpu) * phase(p, 0.68, 0.82);
    image.style.transform = `translateX(${x}px) scale(${1.18 - open * 0.18})`;

    const { at } = PARTS[Math.max(0, step - 1)] ?? PARTS[0];
    lens.current = { x: at[0], y: at[1] };
  });

  useVisibleLoop(stageRef, {
    setup() {
      const stage = stageRef.current;
      const image = imageRef.current;
      if (!stage || !image) {
        return null;
      }
      const at = { ...lens.current };
      let hand: { x: number; y: number } | null = null;
      stage.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "touch") {
          const rect = image.getBoundingClientRect();
          hand = { x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 };
        }
      });
      stage.addEventListener("pointerleave", () => (hand = null));
      return (now, delta) => {
        // Sem o ponteiro por cima, a lente fica na peça da vez e respira um pouco.
        const target = hand ?? { x: lens.current.x + Math.sin(now / 1300) * 0.8, y: lens.current.y + Math.sin(now / 900) * 1.2 };
        const ease = 1 - Math.exp(-delta / (hand ? 90 : 320));
        at.x += (target.x - at.x) * ease;
        at.y += (target.y - at.y) * ease;
        image.style.setProperty("--x", `${at.x}%`);
        image.style.setProperty("--y", `${at.y}%`);
      };
    },
  });

  useEffect(() => {
    const el = listRef.current;
    if (!el || prefersStill()) {
      return;
    }
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          return;
        }
        observer.disconnect();
        const start = performance.now();
        const total = 2600;
        const tick = () => {
          const t = Math.min(1, (performance.now() - start) / total);
          setChecked(Math.floor(t * ITEMS.length + 0.001));
          setScore(Math.round(SCORE * (1 - (1 - t) ** 3)));
          timer = t < 1 ? window.setTimeout(tick, 40) : 0;
        };
        tick();
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section id="cuidar-do-pc" aria-labelledby="xray-title" className="relative pb-24 sm:pb-32">
      <div ref={trackRef} className="scene:h-[330svh]">
        <div className="relative overflow-clip scene:sticky scene:top-0 scene:h-svh">
          <Container className="relative flex flex-col justify-between gap-5 pt-24 sm:pt-28 lg:flex-row lg:items-end scene:pointer-events-none scene:z-10 scene:translate-y-(--away) scene:opacity-(--title)">
            <h2 id="xray-title" className="max-w-[12em] text-[clamp(2.1rem,5.6vw,5.2rem)] type-display">
              Veja onde o PC esquenta
            </h2>
            <p className="max-w-sm text-base leading-relaxed text-pretty text-white/85 sm:text-lg">
              Cada peça lida ao vivo, com aviso quando algo passa do limite que você escolheu. Imagem e números de exemplo.
            </p>
          </Container>
          <div ref={stageRef} className="relative mt-10 h-[40rem] overflow-clip bg-[#0b0a22] scene:absolute scene:inset-0 scene:mt-0 scene:h-auto">
            <div
              ref={imageRef}
              className="absolute top-1/2 left-1/2 aspect-[2000/1180] min-h-full min-w-full -translate-1/2 will-change-transform [--lens:clamp(6rem,12vw,14rem)] [--x:46%] [--y:79%]"
              style={{ width: `max(100%, 100svh * ${RATIO.toFixed(3)})` }}
            >
              <Photo
                src={pc}
                small={pcSmall}
                sizes="(max-width: 640px) 170svh, 100vw"
                alt="Interior de um PC: water cooler, memórias, placa de vídeo e ventoinhas"
                className="absolute inset-0 size-full"
              />
              <div className="absolute inset-0 [clip-path:circle(var(--lens)_at_var(--x)_var(--y))]" aria-hidden>
                <Photo src={heat} small={heatSmall} sizes="(max-width: 640px) 170svh, 100vw" alt="" className="absolute inset-0 size-full" />
              </div>
              <div
                className="pointer-events-none absolute inset-0 translate-x-(--x) translate-y-(--y) before:absolute before:size-[calc(var(--lens)*2)] before:-translate-1/2 before:rounded-full before:shadow-[inset_0_0_0_2px_rgb(255_255_255/0.85),inset_0_0_40px_rgb(255_255_255/0.25),0_20px_60px_#000a]"
                aria-hidden
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_8_15/0.8),transparent_26%)]" aria-hidden />
              <ul>
                {PARTS.map(({ name, value, detail, at, tag }, index) => (
                  <li
                    key={name}
                    className={cn("absolute size-0 transition-[opacity,scale] duration-500 ease-out-expo", index >= part && "scale-75 opacity-0")}
                    style={{ left: `${at[0]}%`, top: `${at[1]}%` }}
                  >
                    <span className="absolute size-3 -translate-1/2 rounded-full bg-white shadow-[0_0_0_5px_rgb(255_255_255/0.3)]" aria-hidden />
                    <div className={cn("absolute rounded-2xl bg-white px-4 py-3 whitespace-nowrap text-[#0b0b18] shadow-[0_24px_50px_-14px_#000]", tag)}>
                      <p className="text-sm font-semibold">{name}</p>
                      <p className="mt-0.5 type-data">
                        <span className="block text-3xl leading-none font-extrabold font-stretch-expanded">{value}</span>
                        <span className="mt-1.5 block text-sm">{detail}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Container className="mt-16 sm:mt-24">
        <div ref={listRef} className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <h3 className="text-[clamp(1.75rem,3.6vw,3rem)] type-display">Um check-up em segundos</h3>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
              Ele só lê: dá uma nota, explica cada aviso em uma frase e leva direto à correção. Nada muda sem você pedir.
            </p>
            <p className="mt-8 flex items-end gap-4">
              <span className="text-[clamp(6rem,17vw,13rem)] leading-[0.78] font-black tracking-[-0.06em] font-stretch-expanded tabular-nums" aria-hidden>
                {score}
              </span>
              <span className="sr-only">Nota {SCORE}</span>
              <span className="pb-1 leading-snug text-muted-foreground">
                <strong className="block text-xl text-foreground">Bom</strong>2 itens pedem atenção
              </span>
            </p>
          </div>

          <div>
            <ul className="space-y-1.5">
              {ITEMS.map(({ name, detail, ok }, index) => {
                const done = index < checked;
                return (
                  <li
                    key={name}
                    className={cn(
                      "flex items-center gap-4 rounded-2xl px-4 py-3.5 transition-[background-color] duration-500 sm:px-5",
                      done ? (ok ? "bg-card" : "bg-warn/12") : "bg-card/40",
                    )}
                  >
                    <span
                      className={cn(
                        "size-3 shrink-0 rounded-full transition-[background-color,scale] duration-500 ease-out-expo",
                        done ? (ok ? "bg-ok" : "bg-warn") : "scale-50 bg-muted-foreground",
                      )}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                      <span className="block text-lg font-bold">{name}</span>
                      <span className={cn("block transition-opacity duration-500", done ? "opacity-100" : "opacity-0", ok ? "text-muted-foreground" : "text-warn")}>{detail}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <p className="text-sm text-muted-foreground">Exemplo de resultado.</p>
              <Link href="/recursos/check-up" prefetch={false} className="group inline-flex min-h-11 items-center gap-2 font-semibold text-flame-core">
                O que o check-up confere
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
