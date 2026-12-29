"use client";

import { useEffect, useRef } from "react";

import { AVERAGE, fps, FRAMES, LOW, WORST } from "./fps-series";

const W = 640;
const H = 360;
const LEFT = 0;
const TOP = 108;
const BOTTOM = 330;
const MAX = 170;

const x = (index: number) => LEFT + (index / (FRAMES.length - 1)) * (W - LEFT);
const y = (value: number) => BOTTOM - (Math.min(MAX, value) / MAX) * (BOTTOM - TOP);
const line = FRAMES.map((ms, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(1000 / ms).toFixed(1)}`).join("");

/** Passo 1 do guia: FPS médio e 1% low, calculados dos mesmos quadros do gráfico. O ponteiro lê quadro por quadro. */
export function FpsArt() {
  const root = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const value = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // O link cobre a linha inteira: quem ouve o ponteiro é a linha, não o desenho.
    const row = root.current?.closest("li");
    const show = (index: number) => {
      const ms = FRAMES[index] ?? 7;
      if (cursor.current && dot.current && value.current) {
        cursor.current.style.transform = `translateX(${(x(index) / W) * 100}%)`;
        dot.current.style.transform = `translateY(${(y(1000 / ms) / H) * 100}%)`;
        value.current.textContent = `${fps(ms)} FPS`;
        value.current.dataset.side = index > FRAMES.length * 0.8 ? "left" : "right";
        value.current.style.color = ms > 12 ? "var(--warn)" : "";
      }
    };
    const move = (event: PointerEvent) => {
      const rect = root.current?.getBoundingClientRect();
      if (rect && event.pointerType !== "touch") {
        const at = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        show(Math.round(at * (FRAMES.length - 1)));
      }
    };
    const leave = () => show(WORST);
    row?.addEventListener("pointermove", move);
    row?.addEventListener("pointerleave", leave);
    return () => {
      row?.removeEventListener("pointermove", move);
      row?.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} className="absolute inset-0 bg-[radial-gradient(100%_120%_at_10%_0%,#134a86,#0b1f3f_52%,#080d1c)]">
      <div className="absolute top-[8%] left-[5%] flex gap-[1.6em] text-[clamp(0.75rem,2.5cqw,1rem)] sm:left-[2.5%]">
        <p>
          <span className="block text-white/70">FPS médio</span>
          <span className="text-[2.6em] type-display leading-none text-flame-core">{AVERAGE}</span>
        </p>
        <p>
          <span className="block text-white/70">1% low</span>
          <span className="text-[2.6em] type-display leading-none text-warn">{LOW}</span>
        </p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="fps-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.3" stopColor="#63b3ff" stopOpacity="0.42" />
            <stop offset="1" stopColor="#63b3ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line}L${W} ${H}L0 ${H}Z`} fill="url(#fps-area)" />
        <line x1="0" x2={W} y1={y(LOW)} y2={y(LOW)} stroke="var(--warn)" strokeWidth="1.5" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
        <path d={line} fill="none" stroke="var(--flame-core)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute left-[2.5%] -translate-y-full pb-1 text-[clamp(0.7rem,2.3cqw,0.85rem)] font-semibold text-warn" style={{ top: `${(y(LOW) / H) * 100}%` }}>
        1% low
      </span>
      <div ref={cursor} className="absolute inset-0 transition-transform duration-150 ease-out" style={{ transform: `translateX(${(x(WORST) / W) * 100}%)` }}>
        <span className="absolute top-[30%] bottom-0 left-0 w-px bg-white/45" />
        <span
          ref={dot}
          className="absolute inset-y-0 left-0 transition-transform duration-150 ease-out"
          style={{ transform: `translateY(${(y(1000 / (FRAMES[WORST] ?? 7)) / H) * 100}%)` }}
        >
          <span className="absolute top-0 left-0 size-3 -translate-1/2 rounded-full bg-white shadow-[0_0_0_5px_rgb(255_255_255/0.2)]" />
        </span>
        {/* Embaixo da linha do 1% low, onde não passa curva nem texto */}
        <span
          ref={value}
          data-side="right"
          className="absolute bottom-[6%] left-3 rounded-lg bg-black/70 px-2.5 py-1 text-[clamp(0.75rem,2.4cqw,0.95rem)] font-bold whitespace-nowrap data-[side=left]:right-[calc(100%+0.75rem)] data-[side=left]:left-auto"
          style={{ color: "var(--warn)" }}
        >
          {fps(FRAMES[WORST] ?? 7)} FPS
        </span>
      </div>
    </div>
  );
}
