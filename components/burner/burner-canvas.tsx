"use client";

import { type RefObject, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import { type BurnerRenderer, type BurnerShape, createBurner } from "./burner-renderer";
import { frameMeter } from "./frame-meter";
import { listenToFrames } from "./meter-loop";

/** Teto de pixels do desenho: acima disso o ganho não aparece e o PC simples sente. */
const MAX_PIXELS = 1_700_000;

type BurnerCanvasProps = {
  /** Onde as chamas ficam agora. Chamada a cada frame com o tamanho do canvas. */
  shape: RefObject<(width: number, height: number) => BurnerShape>;
  pressure?: RefObject<number>;
  onReady?: () => void;
  className?: string;
};

/** As 180 chamas, uma por frame da página. Para fora da tela e com a aba escondida. */
export function BurnerCanvas({ shape, pressure, onReady, className }: BurnerCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useRef(onReady);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) {
      return;
    }
    let burner: BurnerRenderer | null = null;
    let asked = false;
    let gone = false;
    const pointer: [number, number, number] = [0, 0, 0];
    let quality = 1;
    let heat = 0;
    let width = 0;
    let height = 0;
    let drawn = 0;
    let stop: (() => void) | null = null;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (width && height) {
        burner?.resize(width, height, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (width * height))) * quality);
      }
    };
    const frame = (now: number) => {
      if (!width || !burner) {
        return;
      }
      pointer[2] += (heat - pointer[2]) * 0.08;
      burner.draw({
        slots: frameMeter.slots,
        head: frameMeter.head,
        typical: frameMeter.typical,
        time: now / 1000,
        pressure: pressure?.current ?? 0,
        pointer,
        shape: shape.current(width, height),
      });
      if (++drawn === 2) {
        ready.current?.();
      }
      // PC simples: menos pixels antes de deixar a página pesada.
      if (drawn % 90 === 0 && frameMeter.typical > 24 && quality > 0.5) {
        quality *= 0.7;
        resize();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "touch") {
        const rect = canvas.getBoundingClientRect();
        pointer[0] = event.clientX - rect.left;
        pointer[1] = event.clientY - rect.top;
        heat = 1;
      }
    };

    const size = new ResizeObserver(resize);
    const visible = new IntersectionObserver(
      ([entry]) => {
        stop?.();
        stop = null;
        window.removeEventListener("pointermove", onPointer);
        if (entry?.isIntersecting) {
          if (!asked) {
            asked = true;
            void createBurner(canvas).then((renderer) => {
              burner = gone ? null : renderer;
              resize();
            });
          }
          stop = listenToFrames({ frame });
          window.addEventListener("pointermove", onPointer, { passive: true });
        }
        // Sai de cena quando a seção seguinte passa da metade: só um desenho em WebGL roda por vez.
      },
      { rootMargin: "-60% 0px 0px 0px" },
    );
    size.observe(canvas);
    visible.observe(canvas);
    return () => {
      gone = true;
      stop?.();
      size.disconnect();
      visible.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, [pressure, shape]);

  return <canvas ref={ref} className={cn("pointer-events-none absolute inset-0 size-full", className)} aria-hidden />;
}
