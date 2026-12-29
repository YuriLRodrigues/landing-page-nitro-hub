"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

import type { FrameStats } from "@/components/burner/frame-meter";
import { listenToFrames } from "@/components/burner/meter-loop";
import { FrameGraph } from "@/components/hud/frame-graph";
import { changeOverlay, type ItemId, OVERLAY_COLORS, toggleItem, useOverlayLook } from "@/components/hud/overlay-store";
import { phase, prefersStill, useScene } from "@/components/motion/use-scene";
import { RaceView } from "@/components/race/race-view";
import { Container } from "@/components/ui/container";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

/** Cada peça do overlay entra num trecho da rolagem, vinda de um canto da cena. */
const PIECES: { id: ItemId; name: string; label: string; example?: [string, string][]; from: [number, number, number] }[] = [
  { id: "fps", name: "FPS", label: "FPS", from: [58, -20, 9] },
  { id: "ms", name: "Frametime", label: "Frametime", from: [90, 30, -7] },
  { id: "low", name: "1% low", label: "1% low", from: [40, 46, 11] },
  { id: "graph", name: "Gráfico", label: "", from: [104, 4, -5] },
  {
    id: "gpu",
    name: "GPU",
    label: "GPU",
    example: [
      ["97", "%"],
      ["64", "°C"],
      ["182", "W"],
    ],
    from: [66, 38, 8],
  },
  {
    id: "cpu",
    name: "CPU",
    label: "CPU",
    example: [
      ["41", "%"],
      ["71", "°C"],
      ["88", "W"],
    ],
    from: [96, 52, -10],
  },
  { id: "ram", name: "RAM", label: "RAM", example: [["14,2", "GB"]], from: [50, 20, 6] },
];

/** O que cada grupo de peças conta, na ordem em que elas entram. */
const STORY = [
  { title: "FPS", text: "Quantos quadros o jogo desenha por segundo." },
  { title: "1% low", text: "O FPS dos piores momentos. É o que você sente como travada." },
  { title: "Gráfico", text: "Cada subida da linha é um quadro que atrasou." },
  { title: "GPU e CPU", text: "Uso, temperatura e consumo, sem sair do jogo." },
];

const LAYOUTS = [
  { id: "vertical", name: "Vertical" },
  { id: "horizontal", name: "Horizontal" },
] as const;

const decimal = (value: number) => value.toFixed(1).replace(".", ",");

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[0.9375rem] font-semibold transition-[background-color,color,scale] duration-150 active:scale-[0.96] sm:px-3.5",
        pressed ? "bg-white/90 text-[#0b0b18]" : "bg-white/10 text-white hover:bg-white/20",
      )}
    >
      {children}
    </button>
  );
}

/** A cena do overlay: o jogo em tela cheia e as peças entrando uma a uma. No fim, a pessoa monta o dela. */
export function OverlaySection() {
  const trackRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(-1);
  const [stats, setStats] = useState<FrameStats | null>(null);
  const { items, color, layout } = useOverlayLook();
  const horizontal = layout === "horizontal";

  useScene(trackRef, (p) => {
    const panel = panelRef.current;
    if (!panel) {
      return;
    }
    [0.04, 0.16, 0.2, 0.34, 0.48, 0.53, 0.56].forEach((from, index) => {
      panel.style.setProperty(`--p${index}`, (1 - phase(p, from, from + 0.13)).toFixed(3));
    });
    setStep(p < 0.02 ? -1 : p < 0.16 ? 0 : p < 0.33 ? 1 : p < 0.47 ? 2 : p < 0.7 ? 3 : 4);
  });

  useEffect(() => {
    const el = trackRef.current;
    if (!el) {
      return;
    }
    let stop: (() => void) | null = null;
    const observer = new IntersectionObserver(([entry]) => {
      stop?.();
      stop = entry?.isIntersecting ? listenToFrames({ stats: setStats }) : null;
    });
    observer.observe(el);
    return () => {
      stop?.();
      observer.disconnect();
    };
  }, []);

  const measured: Partial<Record<ItemId, [string, string][]>> = {
    fps: [[stats ? String(Math.round(stats.fps)) : "--", ""]],
    ms: [[stats ? decimal(stats.ms) : "--", "ms"]],
    low: [[stats ? String(Math.round(stats.low)) : "--", ""]],
  };
  const building = step < 4;

  return (
    <section ref={trackRef} id="recursos" aria-labelledby="overlay-title" className="relative scene:h-[330svh]">
      <div id="ver-o-fps" className="relative isolate flex min-h-[50rem] flex-col overflow-clip scene:sticky scene:top-0 scene:h-svh scene:min-h-0">
        <RaceView
          className="-z-10"
          liftClassName={cn(
            "-translate-y-[3svh] transition-[translate] duration-1000 ease-out-expo max-lg:opacity-0 scene:max-lg:opacity-100",
            !building && "-translate-y-[40svh] sm:-translate-y-[30svh]",
          )}
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--background),transparent_22%,transparent_52%,rgb(8_8_15/0.86))]" aria-hidden />

        <Container className="flex flex-1 flex-col pt-24 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pt-28 lg:pb-10">
          <div className="relative flex flex-1 flex-col gap-6 lg:flex-row lg:justify-between">
            <div
              ref={panelRef}
              className={cn(
                "relative h-fit rounded-xl text-white type-data transition-colors duration-500",
                step < 0 ? "bg-black/70 scene:bg-transparent" : "bg-black/70",
                horizontal ? "flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3" : "w-[17.5rem] space-y-1 p-4 sm:w-80 sm:p-5 lg:w-[25rem] lg:space-y-1.5 lg:p-6",
                items.length === 0 && "invisible",
              )}
              style={{ "--label": color } as CSSProperties}
            >
              {PIECES.map(({ id, label, example, from: [x, y, turn] }, index) =>
                items.includes(id) ? (
                  <div
                    key={id}
                    style={{
                      transform: `translate3d(calc(var(--p${index}, 0) * ${x * 0.55}vw), calc(var(--p${index}, 0) * ${y}svh), 0) rotate(calc(var(--p${index}, 0) * ${turn}deg)) scale(calc(1 + var(--p${index}, 0) * 1.1))`,
                      opacity: `calc(1.4 - var(--p${index}, 0) * 1.4)`,
                    }}
                    className={cn(
                      "flex origin-left items-baseline text-[0.9375rem] leading-snug sm:text-base",
                      !horizontal && "lg:text-xl",
                      horizontal ? "gap-2" : "gap-3",
                      id === "fps" && !horizontal && "pb-1.5",
                    )}
                  >
                    {id === "graph" ? (
                      <FrameGraph key={`${color}${layout}`} color={color} className={horizontal ? "h-7 w-28" : "my-1.5 h-11 w-full lg:h-16"} />
                    ) : (
                      <>
                        <span className={cn("font-bold text-(--label) transition-colors duration-300", !horizontal && "w-20 shrink-0 lg:w-26")}>{label}</span>
                        <span className={cn("flex gap-3 font-semibold", id === "fps" && !horizontal && "text-5xl leading-none font-extrabold font-stretch-expanded lg:text-7xl")}>
                          {(example ?? measured[id] ?? []).map(([value, unit]) => (
                            <span key={unit} className="whitespace-nowrap">
                              {value}
                              {unit ? <span className="font-normal text-white/70"> {unit}</span> : null}
                            </span>
                          ))}
                        </span>
                      </>
                    )}
                  </div>
                ) : null,
              )}
            </div>

            <h2
              id="overlay-title"
              className={cn(
                "text-[clamp(2.1rem,5.6vw,5.2rem)] type-display text-white transition-opacity duration-500 lg:max-w-[11em] lg:text-right scene:max-lg:absolute scene:max-lg:top-[17rem]",
                !building && "scene:max-lg:opacity-0",
              )}
            >
              O FPS por cima do jogo, do seu jeito
            </h2>
          </div>

          <div className="relative grid items-end">
            <dl className="hidden max-w-md scene:col-start-1 scene:row-start-1 scene:grid [&>*]:col-start-1 [&>*]:row-start-1" aria-hidden={!building}>
              {STORY.map(({ title, text }, index) => (
                <div
                  key={title}
                  className={cn(
                    "transition-[opacity,translate] duration-500 ease-out-expo",
                    index === step ? "opacity-100" : "opacity-0",
                    index < step && "-translate-y-8",
                    index > step && "translate-y-8",
                  )}
                >
                  <dt className="text-3xl type-display text-white sm:text-5xl">{title}</dt>
                  <dd className="mt-2 text-lg leading-snug text-balance text-white/85">{text}</dd>
                </div>
              ))}
            </dl>

            <div
              // Quem chega aqui pelo Tab vai direto para o fim da cena, com o overlay já montado.
              onFocus={() => {
                const track = trackRef.current;
                if (building && track && !prefersStill()) {
                  requestAnimationFrame(() => window.scrollTo({ top: track.offsetTop + track.offsetHeight - window.innerHeight, behavior: "instant" }));
                }
              }}
              className={cn(
                "rounded-3xl glass-clear p-4 transition-[opacity,translate] duration-700 ease-out-expo sm:p-5 scene:col-start-1 scene:row-start-1",
                building && "scene:pointer-events-none scene:translate-y-16 scene:opacity-0",
              )}
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-8 sm:gap-y-3">
                <div role="group" aria-label="Itens do overlay" className="flex flex-wrap gap-1.5">
                  {PIECES.map(({ id, name }) => (
                    <Chip key={id} pressed={items.includes(id)} onClick={() => toggleItem(id)}>
                      {name}
                    </Chip>
                  ))}
                </div>
                <div role="group" aria-label="Layout do overlay" className="flex gap-1 sm:gap-1.5">
                  {LAYOUTS.map(({ id, name }) => (
                    <Chip key={id} pressed={layout === id} onClick={() => changeOverlay({ layout: id })}>
                      {name}
                    </Chip>
                  ))}
                </div>
                <div role="group" aria-label="Cor do overlay" className="flex sm:gap-1">
                  {OVERLAY_COLORS.map(({ name, value }) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={color === value}
                      aria-label={name}
                      onClick={() => changeOverlay({ color: value })}
                      className="group grid size-11 cursor-pointer place-items-center rounded-full"
                    >
                      <span
                        className={cn(
                          "grid size-7 place-items-center rounded-full text-background transition-[scale,box-shadow] duration-200 group-hover:scale-110 group-active:scale-90",
                          color === value && "shadow-[0_0_0_3px_rgb(10_10_22),0_0_0_5px_#fff]",
                        )}
                        style={{ backgroundColor: value }}
                      >
                        {color === value ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-pretty text-white/80">
                Monte o seu: ele acompanha você pelo resto da página. FPS, frametime e gráfico são daqui; GPU, CPU e RAM são exemplos.
                <span className="max-sm:hidden">
                  {" "}
                  No app, o overlay não injeta nada no jogo, e <kbd className="font-sans font-semibold text-white">Ctrl+Shift+O</kbd> liga e desliga.
                </span>
              </p>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
