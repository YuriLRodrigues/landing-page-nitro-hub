"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { phase, prefersStill, useBox, useScene } from "@/components/motion/use-scene";

import { cn } from "@/lib/utils";
import { Flame } from "lucide-react";

import { BurnerCanvas } from "./burner-canvas";
import type { BurnerShape } from "./burner-renderer";
import { frameMeter, type FrameStats } from "./frame-meter";
import { listenToFrames, measureAgain, worst } from "./meter-loop";
import { StillRing } from "./still-ring";

/** Tempo que o botão trava a página, em ms: um engasgo fácil de sentir. */
const STUTTER_MS = 140;

const whole = (value: number) => Math.round(value).toString();
const decimal = (value: number) => value.toFixed(1).replace(".", ",");
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Trava a página de propósito: enquanto este laço roda, nenhum frame sai. */
function blockPage(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end);
}

/**
 * O medidor do topo: 180 chamas, uma para cada frame de verdade desta página. Começa em anel, com FPS, frametime e 1% low no
 * centro. Ao rolar, o anel abre e vira uma linha de ponta a ponta: o gráfico de frametime.
 */
export function LiveBurner({ className }: { className?: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const box = useBox(ringRef);
  const [stats, setStats] = useState<FrameStats | null>(null);
  const [live, setLive] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  const shape = useRef((width: number, height: number): BurnerShape => {
    const radius = box.current.width / 2;
    const open = progress.current;
    const cx = box.current.left + radius;
    const cy = box.current.top + radius;
    return {
      x: mix(cx, width / 2, open),
      y: mix(cy - radius, height * 0.8, open),
      bend: (1 - open) ** 1.35,
      length: mix(Math.PI * 2 * radius, width * 1.02, open),
      unit: mix(radius, Math.min(height * 0.46, width * 0.62), open),
    };
  });

  useScene(trackRef, (raw) => {
    if (prefersStill()) {
      return;
    }
    const open = phase(raw, 0.08, 0.74);
    progress.current = open;
    const { left, top, width, stageWidth, stageHeight } = box.current;
    const x = (stageWidth / 2 - left - width / 2) * open;
    const y = (stageHeight * 0.42 - top - width / 2) * open;
    // O arco passa por cima dos números ao abrir: eles somem nessa hora e voltam acima da linha.
    const shown = open < 0.4 ? 1 - phase(open, 0.05, 0.2) : phase(open, 0.6, 0.85);
    const readout = readoutRef.current;
    if (readout) {
      readout.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      readout.style.opacity = String(shown);
      readout.inert = shown < 0.3;
    }
    captionRef.current?.style.setProperty("opacity", String(phase(raw, 0.55, 0.8)));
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

  const stutter = () => {
    const before = frameMeter.stats();
    worst.ms = 0;
    requestAnimationFrame(() => setTimeout(() => blockPage(STUTTER_MS)));
    measureAgain();
    window.setTimeout(
      () => {
        const after = frameMeter.stats();
        if (after && before) {
          setReport(
            `A página travou por ${Math.round(worst.ms)} ms. A média quase não sente (${whole(after.average)} FPS), mas o 1% low foi de ${whole(before.low)} para ${whole(after.low)}. É por isso que o jogo engasga com o FPS alto.`,
          );
        }
      },
      prefersStill() ? 3600 : 700,
    );
  };

  const onReady = useCallback(() => setLive(true), []);

  return (
    <div ref={trackRef} className={cn("scene:h-[190svh]", className)}>
      <div
        role="group"
        aria-label="Medidor de FPS desta página"
        className="relative min-h-[calc(var(--r)*3.4+7rem)] overflow-clip [--r:min(35vw,15rem)] lg:h-svh lg:min-h-[38rem] lg:[--r:min(15.4vw,31svh)] scene:sticky scene:top-0 scene:h-svh"
      >
        <BurnerCanvas shape={shape} onReady={onReady} />
        <div
          ref={ringRef}
          className="absolute top-[calc(var(--r)*0.62)] left-[calc(50%-var(--r))] size-[calc(var(--r)*2)] lg:top-[calc(50%-var(--r)+1.5rem)] lg:left-[calc(74%-var(--r))]"
        >
          <StillRing hidden={live} />
          <div ref={readoutRef} className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-[max(0.8rem,calc(var(--r)*0.068))] text-muted-foreground">Esta página, agora</p>
            <p className="mt-[calc(var(--r)*0.03)] flex items-baseline gap-[calc(var(--r)*0.045)]">
              <span className="text-[calc(var(--r)*0.56)] leading-[0.86] font-extrabold tracking-[-0.03em] font-stretch-expanded tabular-nums">
                {stats ? whole(stats.fps) : "--"}
              </span>
              <span className="text-[calc(var(--r)*0.13)] font-bold text-primary-soft font-stretch-expanded">FPS</span>
            </p>
            <dl className="mt-[calc(var(--r)*0.08)] flex gap-[calc(var(--r)*0.1)] text-[max(0.9rem,calc(var(--r)*0.082))] leading-tight whitespace-nowrap type-data">
              <div className="flex gap-[0.4em]">
                <dt className="text-muted-foreground">frametime</dt>
                <dd className="font-semibold">{stats ? decimal(stats.ms) : "--"} ms</dd>
              </div>
              <div className="flex gap-[0.4em]">
                <dt className="text-muted-foreground">1% low</dt>
                <dd className="font-semibold">{stats ? whole(stats.low) : "--"}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={stutter}
              className="mt-[calc(var(--r)*0.12)] inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-warn/45 bg-warn/10 px-4 text-[0.9375rem] font-semibold whitespace-nowrap text-warn transition-[background-color,border-color,scale] duration-150 hover:border-warn/80 hover:bg-warn/20 active:scale-[0.97]"
            >
              <Flame className="size-4" aria-hidden />
              Provocar um engasgo
            </button>
            <p
              className="absolute top-[calc(50%+var(--r)*0.62)] mt-3 w-[min(30rem,88vw)] text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground [text-shadow:0_0_6px_var(--background),0_0_12px_var(--background)] empty:hidden max-lg:top-[calc(100%+var(--r)*0.42)]"
              aria-live="polite"
            >
              {report}
            </p>
          </div>
        </div>

        <div ref={captionRef} className="pointer-events-none absolute inset-x-0 top-[calc(4.75rem+4svh)] hidden px-4 text-center opacity-0 scene:block">
          <p className="mx-auto max-w-[20em] text-[clamp(1.6rem,3.7vw,3.4rem)] type-display">O anel aberto é o gráfico de frametime</p>
        </div>
      </div>
    </div>
  );
}
