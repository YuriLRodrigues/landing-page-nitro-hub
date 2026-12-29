"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { prefersStill } from "@/components/motion/use-scene";
import { RaceControl } from "@/components/race/race-control";
import { RaceGraph } from "@/components/race/race-graph";
import { RaceView } from "@/components/race/race-view";
import { Container } from "@/components/ui/container";

import { cn } from "@/lib/utils";
import { ArrowRight, Play, RotateCcw } from "lucide-react";

/** O que o Modo jogo muda durante a partida. Antes e depois são iguais de propósito: é a promessa do recurso. */
const LANES = [
  { what: "Programas", normal: "3 abertos", playing: "Fechados" },
  { what: "Energia", normal: "Equilibrado", playing: "Alto desempenho" },
  { what: "Memória", normal: "Em uso", playing: "Limpa" },
  { what: "Tela", normal: "1920 × 1080", playing: "1440 × 1080" },
];

const STAGES = {
  before: { name: "Antes", text: "Programas abertos disputam o PC com o jogo." },
  playing: { name: "Jogando", text: "O que atrapalha fechou, e o PC ficou para o jogo." },
  after: { name: "Fechou o jogo", text: "Tudo voltou como estava." },
} as const;
type Stage = keyof typeof STAGES;

const AUTO_PLAY_MS = 1400;

const Line = ({ className }: { className: string }) => <span className={cn("block h-2 rounded-full bg-white/15", className)} />;

/** Janela de programa. No celular e no tablet fica só a barra de título, para não tampar a nave. */
function AppWindow({ name, detail, closed, delay, children }: { name: string; detail?: string; closed: boolean; delay: number; children: ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-[#191926] px-3 py-2.5 shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_30px_60px_-10px_#000] transition-[opacity,scale,translate] duration-350 ease-ui lg:p-4",
        closed && "translate-y-6 scale-90 opacity-0",
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <p className="flex items-center justify-between gap-2.5 text-sm font-semibold text-white/85">
        <span>
          {name}
          {detail ? <span className="max-sm:hidden">{detail}</span> : null}
        </span>
        <span className="size-2.5 rounded-full bg-white/25" />
      </p>
      <div className="mt-3 hidden lg:block">{children}</div>
    </div>
  );
}

/** A mesma partida em três tempos: PC cheio, jogando e tudo de volta. Aperta JOGAR sozinha uma vez; depois é da pessoa. */
export function GameModeSection() {
  const panelRef = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [control] = useState(() => new RaceControl());
  const controlRef = useRef(control);
  const [stage, setStage] = useState<Stage>("playing");
  const [touched, setTouched] = useState(false);
  const playing = stage === "playing";

  useEffect(() => {
    controlRef.current.load = playing ? 0 : 1;
  }, [playing]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || prefersStill()) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) {
          return;
        }
        if (entry.intersectionRatio >= 0.9) {
          observer.disconnect();
          timer.current = window.setTimeout(() => setStage("playing"), AUTO_PLAY_MS);
        } else if (!entry.isIntersecting) {
          setStage("before");
        }
      },
      { threshold: [0, 0.9] },
    );
    observer.observe(panel);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer.current);
    };
  }, []);

  const toggle = () => {
    window.clearTimeout(timer.current);
    setTouched(true);
    setStage(playing ? "after" : "playing");
  };

  return (
    <section
      id="desempenho"
      aria-labelledby="game-mode-title"
      className="relative isolate flex min-h-[57rem] flex-col overflow-clip sm:min-h-[max(100svh,48rem)] lg:h-svh lg:max-h-[70rem] lg:min-h-[42rem]"
    >
      <RaceView
        control={control}
        className="-z-10 [mask-image:linear-gradient(180deg,transparent,#000_16%,#000_74%,transparent)] max-sm:bottom-auto max-sm:h-[42rem]"
        shipClassName="w-[34%] max-w-[36rem] min-w-[15rem]"
        liftClassName="-translate-y-[16.5rem] sm:-translate-y-[24.5rem] lg:-translate-y-[max(15.5rem,27svh)]"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent,rgb(8_8_15/0.6)_14%,transparent_42%)]" aria-hidden />

      <Container className="flex flex-1 flex-col gap-6 pt-24 pb-10 sm:pt-28 lg:pb-14">
        <h2 id="game-mode-title" className="max-w-[17em] text-[clamp(1.75rem,4.2vw,4rem)] type-display text-white">
          Prepara o PC para jogar. Depois devolve como estava
        </h2>

        {/* As janelas ficam nas margens do título; o meio é da nave. */}
        <div className="flex flex-1 flex-wrap content-start gap-2 lg:flex-nowrap lg:items-center lg:justify-between" aria-hidden>
          <div className="contents lg:flex lg:w-[24%] lg:flex-col lg:gap-4">
            <AppWindow name="Navegador" detail=", 23 abas" closed={playing} delay={0}>
              <span className="flex gap-1">
                {Array.from({ length: 8 }, (_, i) => (
                  <span key={i} className="h-3.5 flex-1 rounded-t-md bg-white/12" />
                ))}
              </span>
              <span className="mt-2.5 block h-14 rounded-lg bg-white/8" />
            </AppWindow>
            <AppWindow name="Atualizador" closed={playing} delay={70}>
              <span className="block h-2.5 overflow-hidden rounded-full bg-white/10">
                <span className="block h-full w-2/5 rounded-full bg-flame" />
              </span>
              <Line className="mt-2.5 w-2/3" />
            </AppWindow>
          </div>
          <div className="contents lg:block lg:w-[24%]">
            <AppWindow name="Loja de jogos" closed={playing} delay={140}>
              <span className="grid grid-cols-3 gap-2">
                <span className="aspect-[3/4] rounded-lg bg-[linear-gradient(160deg,#5748e8,#241a7a)]" />
                <span className="aspect-[3/4] rounded-lg bg-[linear-gradient(160deg,#2f8fe0,#123b6e)]" />
                <span className="aspect-[3/4] rounded-lg bg-[linear-gradient(160deg,#8a4bd6,#38195f)]" />
              </span>
            </AppWindow>
          </div>
        </div>

        <div ref={panelRef} className="relative rounded-3xl glass-clear p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={toggle}
              className={cn(
                "inline-flex min-h-12 w-44 cursor-pointer items-center justify-center gap-2 rounded-full font-extrabold transition-[background-color,color,scale,box-shadow] duration-200 active:scale-[0.97]",
                playing ? "bg-white/90 text-background hover:bg-white" : "bg-primary-strong text-white font-stretch-expanded hover:bg-[#6d5dfa]",
              )}
            >
              {playing ? <RotateCcw className="size-4" aria-hidden /> : <Play className="size-4 fill-current" aria-hidden />}
              {playing ? "Fechar o jogo" : "JOGAR"}
            </button>
            <p className="min-w-0 flex-1 basis-60 leading-snug text-white/80 max-sm:min-h-[4.5rem]" aria-live={touched ? "polite" : "off"}>
              <span className="block text-lg font-bold text-white sm:text-xl">{STAGES[stage].name}</span>
              {STAGES[stage].text}
            </p>
            <RaceGraph control={control} className="hidden h-12 min-w-0 flex-1 basis-72 scene:block" />
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/10 pt-4 lg:grid-cols-4" aria-hidden>
            {LANES.map(({ what, normal, playing: during }) => (
              <div key={what} className="min-w-0">
                <dt className="text-sm text-white/70">{what}</dt>
                <dd className="mt-0.5 grid leading-snug font-semibold [&>*]:col-start-1 [&>*]:row-start-1">
                  <span className={cn("text-white transition-[opacity,translate] duration-350 ease-ui", playing && "-translate-y-2 opacity-0")}>{normal}</span>
                  <span className={cn("text-flame-core transition-[opacity,translate] duration-350 ease-ui", !playing && "translate-y-2 opacity-0")}>{during}</span>
                </dd>
              </div>
            ))}
          </dl>
          <table className="sr-only">
            <caption>O que o Modo jogo muda antes, durante e depois da partida</caption>
            <thead>
              <tr>
                <th scope="col">O que muda</th>
                {Object.values(STAGES).map(({ name }) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LANES.map(({ what, normal, playing: during }) => (
                <tr key={what}>
                  <th scope="row">{what}</th>
                  <td>{normal}</td>
                  <td>{during}</td>
                  <td>{normal}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm leading-relaxed text-white/80">
            <p>Exemplo. Você escolhe o que muda, e o ganho depende do seu PC.</p>
            <Link href="/recursos/modo-jogo" prefetch={false} className="group inline-flex min-h-9 items-center gap-1.5 font-semibold text-white">
              Modo jogo em detalhes
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
