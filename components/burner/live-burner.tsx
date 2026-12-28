"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { Flame } from "lucide-react";

import { type BurnerRenderer, createBurner } from "./burner-renderer";
import { frameMeter, type FrameStats, SLOTS } from "./frame-meter";

/** Tempo que o botão trava a página, em ms: um engasgo fácil de sentir. */
const STUTTER_MS = 140;
/** Até aqui a página ainda está abrindo, em ms: esses engasgos não entram na média. */
const WARM_UP_MS = 1500;

const whole = (value: number) => Math.round(value).toString();
const decimal = (value: number) => value.toFixed(1).replace(".", ",");

/** Trava a página de propósito: enquanto este laço roda, nenhum frame sai. */
function blockPage(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end);
}

/**
 * O medidor do topo: um queimador em que cada chama é um frame de verdade desta página, com FPS, frametime e 1% low no
 * centro. Para fora da tela e com a aba escondida. Com "reduzir movimento", mede em silêncio e mostra o resultado parado.
 */
export function LiveBurner({ className }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stutterRef = useRef<() => void>(() => {});
  const [stats, setStats] = useState<FrameStats | null>(null);
  const [live, setLive] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) {
      return;
    }

    const meter = frameMeter;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const burner: BurnerRenderer | null = createBurner(canvas);
    let quality = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = 0;
    let onScreen = false;
    let measured = 0;
    let lastStats = 0;
    let warm = false;
    let slowest = 0;
    let pressure = 0;
    const wind: [number, number] = [0, 0];
    const pointer: [number, number, number] = [0, 0, 0];
    let pointerHeat = 0;

    const draw = (time: number) =>
      burner?.draw({
        slots: meter.slots,
        head: meter.head,
        typical: meter.typical,
        time: time / 1000,
        pressure,
        wind,
        pointer,
      });

    const resize = () => {
      burner?.resize(Math.round(Math.min(1100, Math.max(64, canvas.clientWidth * quality))));
      draw(performance.now());
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      slowest = Math.max(slowest, meter.push(now));
      measured++;
      if (!warm && now > WARM_UP_MS) {
        warm = true;
        meter.restart();
      }

      if (now - lastStats > 250) {
        lastStats = now;
        const next = meter.stats();
        if (next && !still.matches) {
          setStats(next);
        }
      }

      if (still.matches) {
        if (measured > SLOTS) {
          stop();
          draw(0);
          setStats(meter.stats());
          setLive(true);
        }
        return;
      }

      const target = Math.min(1, window.scrollY / (window.innerHeight * 0.8));
      pressure += (target - pressure) * 0.08;
      wind[0] *= 0.94;
      wind[1] *= 0.94;
      pointer[2] += (pointerHeat - pointer[2]) * 0.08;
      draw(now);

      // PC simples: menos pixels antes de deixar a página pesada.
      if (measured % 90 === 0 && meter.typical > 24 && quality > 0.5) {
        quality = Math.max(0.5, quality * 0.7);
        resize();
      }
      if (measured === 2) {
        setLive(true);
      }
    };

    const start = () => {
      if (!raf && onScreen && document.visibilityState === "visible") {
        measured = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      meter.pause();
    }

    const onVisibility = () => (document.visibilityState === "visible" ? start() : stop());
    const onMotionChange = () => {
      stop();
      start();
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const radius = rect.width * 0.29;
      const x = (e.clientX - rect.left - rect.width / 2) / radius;
      const y = -(e.clientY - rect.top - rect.height / 2) / radius;
      const clamp = (v: number) => Math.max(-0.9, Math.min(0.9, v));
      wind[0] = clamp(wind[0] + (x - pointer[0]) * 0.35);
      wind[1] = clamp(wind[1] + (y - pointer[1]) * 0.35);
      pointer[0] = x;
      pointer[1] = y;
      pointerHeat = Math.hypot(x, y) < 1.9 ? 1 : 0;
    };

    stutterRef.current = () => {
      const before = meter.stats();
      slowest = 0;
      requestAnimationFrame(() => setTimeout(() => blockPage(STUTTER_MS)));
      if (still.matches) {
        start();
      }
      window.setTimeout(
        () => {
          const after = meter.stats();
          if (!after || !before) {
            return;
          }
          setReport(
            `A página travou por ${Math.round(slowest)} ms. A média quase não sente (${whole(after.average)} FPS), mas o 1% low foi de ${whole(before.low)} para ${whole(after.low)}. É por isso que o jogo engasga com o FPS alto.`,
          );
        },
        still.matches ? 3600 : 700,
      );
    };

    const intersection = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      if (onScreen) {
        start();
      } else {
        stop();
      }
    });
    const size = new ResizeObserver(resize);
    intersection.observe(box);
    size.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    still.addEventListener("change", onMotionChange);
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      stop();
      intersection.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      still.removeEventListener("change", onMotionChange);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div className={cn("min-w-0", className)}>
      <div ref={boxRef} className="@container relative mx-auto aspect-square w-full" role="group" aria-label="Medidor de FPS desta página">
        {/* Anel parado: aparece antes do JavaScript e some quando as chamas acendem. */}
        <svg viewBox="0 0 100 100" className={cn("absolute inset-0 size-full -rotate-90 transition-opacity duration-700", live && "opacity-0")} aria-hidden>
          <circle cx="50" cy="50" r="40" fill="none" stroke="var(--flame-core)" strokeOpacity="0.55" strokeWidth="0.25" />
          <circle cx="50" cy="50" r="43.5" fill="none" stroke="var(--primary)" strokeOpacity="0.55" strokeWidth="7" pathLength={SLOTS} strokeDasharray="0.35 0.65" />
          <circle cx="50" cy="50" r="41.7" fill="none" stroke="var(--flame)" strokeOpacity="0.9" strokeWidth="3.4" pathLength={SLOTS} strokeDasharray="0.45 0.55" />
        </svg>
        <canvas ref={canvasRef} className="pointer-events-none absolute -inset-[19%] size-[138%] max-w-none" aria-hidden />

        <div className="absolute inset-[14%] flex flex-col items-center justify-center text-center">
          <p className="text-[max(0.8rem,2.7cqw)] text-muted-foreground">Esta página, agora</p>
          <p className="mt-[1cqw] flex items-baseline gap-[1.6cqw]">
            <span className="text-[21cqw] leading-[0.86] font-extrabold tracking-[-0.03em] font-stretch-expanded tabular-nums">{stats ? whole(stats.fps) : "--"}</span>
            <span className="text-[5cqw] font-bold text-primary-soft font-stretch-expanded">FPS</span>
          </p>
          <dl className="mt-[3cqw] flex gap-[5cqw] text-[max(0.9rem,3.4cqw)] leading-tight type-data">
            <div className="flex gap-[1.4cqw]">
              <dt className="text-muted-foreground">frametime</dt>
              <dd className="font-semibold">{stats ? decimal(stats.ms) : "--"} ms</dd>
            </div>
            <div className="flex gap-[1.4cqw]">
              <dt className="text-muted-foreground">1% low</dt>
              <dd className="font-semibold">{stats ? whole(stats.low) : "--"}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => stutterRef.current()}
            className="mt-[4.5cqw] inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-warn/45 bg-warn/10 px-4 text-[0.9375rem] font-semibold text-warn transition-colors hover:border-warn/80 hover:bg-warn/20"
          >
            <Flame className="size-4" aria-hidden />
            Provocar um engasgo
          </button>
        </div>
      </div>
      <p
        className="relative z-10 mx-auto mt-4 min-h-[4.9rem] max-w-md text-center text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground [text-shadow:0_0_6px_var(--background),0_0_12px_var(--background)]"
        aria-live="polite"
      >
        {report ?? "Medição de verdade: cada chama é um frame que o seu navegador acabou de desenhar. Azul saiu no tempo, amarela atrasou."}
      </p>
    </div>
  );
}
