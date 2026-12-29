"use client";

import { useEffect, useRef } from "react";

import { frameMeter } from "@/components/burner/frame-meter";
import { listenToFrames } from "@/components/burner/meter-loop";

const POINTS = 60;

/** Gráfico do frametime desta página: cada ponto é o pior de três frames seguidos, para o engasgo não se perder. */
export function FrameGraph({ className, color }: { className?: string; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const width = (canvas.width = canvas.clientWidth * scale);
    const height = (canvas.height = canvas.clientHeight * scale);
    let skip = 0;
    return listenToFrames({
      frame() {
        if (skip++ % 3) {
          return;
        }
        const { slots, head, typical } = frameMeter;
        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = 1.5 * scale;
        ctx.lineJoin = "round";
        ctx.strokeStyle = color;
        ctx.beginPath();
        for (let i = 0; i < POINTS; i++) {
          const at = head + i * 3;
          const ms = Math.max(slots[at % 180] ?? 0, slots[(at + 1) % 180] ?? 0, slots[(at + 2) % 180] ?? 0);
          const y = height * (0.86 - Math.min(1, Math.max(0, ms / typical - 0.9) / 3) * 0.74);
          ctx.lineTo((i / (POINTS - 1)) * width, y);
        }
        ctx.stroke();
      },
    });
  }, [color]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
