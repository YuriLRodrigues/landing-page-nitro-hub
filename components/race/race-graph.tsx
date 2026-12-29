"use client";

import { useEffect, useRef } from "react";

import type { RaceControl } from "./race-control";

const POINTS = 90;
/** Quadro normal da partida de exemplo, em ms. */
const TYPICAL = 7;

/** O tempo de cada quadro, de exemplo: os picos são os engasgos. */
export function RaceGraph({ control, className }: { control: RaceControl; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    // Desenhado pelo processador: é pequeno, e assim não trava a placa ao estrear.
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) {
      return;
    }
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const times: number[] = Array.from({ length: POINTS }, () => TYPICAL);
    let width = 0;
    let height = 0;
    const size = new ResizeObserver(() => {
      width = canvas.width = canvas.clientWidth * scale;
      height = canvas.height = canvas.clientHeight * scale;
    });
    size.observe(canvas);
    const stop = control.listen((ms) => {
      times.push(ms);
      times.shift();
      ctx.clearRect(0, 0, width, height);
      const stroke = ctx.createLinearGradient(0, height * 0.7, 0, 0);
      stroke.addColorStop(0, "#7cc4ff");
      stroke.addColorStop(0.4, "#ffbd4a");
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2 * scale;
      ctx.lineJoin = "round";
      ctx.beginPath();
      times.forEach((time, i) => ctx.lineTo((i / (POINTS - 1)) * width, height * (0.88 - Math.min(1, Math.max(0, time / TYPICAL - 1.1) / 5.5) * 0.8)));
      ctx.stroke();
    });
    return () => {
      stop();
      size.disconnect();
    };
  }, [control]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
