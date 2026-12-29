"use client";

import { type CSSProperties, useState } from "react";

import { Photo } from "@/components/ui/photo";

import scene from "@/assets/pista.webp";
import { cn } from "@/lib/utils";

import { DemoWindow, Picker, Slider } from "./kit";

const COLORS = [
  { name: "Nitro", value: "#6150f0", ink: "#fff" },
  { name: "Azul", value: "#2563eb", ink: "#fff" },
  { name: "Verde", value: "#22c55e", ink: "#06170c" },
  { name: "Ciano", value: "#06b6d4", ink: "#04161a" },
];
const CORNERS = [
  { name: "Arredondados", radius: 20 },
  { name: "Suaves", radius: 9 },
  { name: "Retos", radius: 0 },
];

/** Aparência: tema, cor, cantos e o fosco do vidro mudando a janela na hora. */
export function LookDemo() {
  const [light, setLight] = useState(0);
  const [color, setColor] = useState(0);
  const [corner, setCorner] = useState(0);
  const [frost, setFrost] = useState(55);
  const radius = CORNERS[corner]?.radius ?? 0;
  const ink = light ? "#14142a" : "#f3f3fa";

  return (
    <DemoWindow
      path="Aparência"
      caption="Demonstração: a janela é um desenho, e o vidro dela é parecido com o Vidro fosco do app."
      aside={
        <>
          <Picker label="Tema" options={["Escuro", "Claro"]} value={light} onChange={setLight} />
          <div role="group" aria-label="Cor de destaque" className="flex gap-2.5">
            {COLORS.map(({ name, value }, index) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-pressed={index === color}
                onClick={() => setColor(index)}
                className={cn(
                  "grid size-12 cursor-pointer place-items-center rounded-full border-2 transition-colors",
                  index === color ? "border-foreground" : "border-transparent hover:border-foreground/30",
                )}
              >
                <span className="size-8 rounded-full" style={{ backgroundColor: value }} />
              </button>
            ))}
          </div>
          <Picker label="Cantos" options={CORNERS.map(({ name }) => name)} value={corner} onChange={setCorner} />
          <Slider label="Intensidade do fosco" value={frost} min={0} max={100} step={5} output={`${frost}%`} onChange={setFrost} />
        </>
      }
    >
      <div className="relative grid min-h-96 place-items-center overflow-clip rounded-2xl p-5 @4xl:h-full" aria-hidden>
        <Photo src={scene} alt="" className="absolute inset-0 size-full object-cover" />
        <div
          className="relative grid w-full max-w-lg grid-cols-[auto_minmax(0,1fr)] overflow-clip border transition-[border-radius,color] duration-300"
          style={
            {
              color: ink,
              borderColor: light ? "rgb(20 20 42 / 25%)" : "rgb(255 255 255 / 25%)",
              borderRadius: radius,
              backdropFilter: `blur(${(frost * 0.32).toFixed(1)}px) saturate(1.4)`,
              backgroundColor: light ? "rgb(240 240 250 / 80%)" : "rgb(16 16 28 / 70%)",
              "--r": `${radius * 0.6}px`,
              "--c": COLORS[color]?.value,
              "--on-c": COLORS[color]?.ink,
            } as CSSProperties
          }
        >
          <div className="space-y-2.5 border-r border-current/15 p-4 sm:p-5">
            {[0, 1, 2, 3, 4].map((item) => (
              <span key={item} className={cn("block size-9 rounded-(--r) transition-[border-radius,background-color] duration-300", item === 1 ? "bg-(--c)" : "bg-current/12")} />
            ))}
          </div>
          <div className="p-4 sm:p-6">
            <p className="text-xl type-title sm:text-2xl">Início</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                ["CPU", "62 °C"],
                ["GPU", "71 °C"],
              ].map(([name, value]) => (
                <p key={name} className="rounded-(--r) bg-current/8 p-3.5 transition-[border-radius] duration-300">
                  <span className="block text-sm opacity-80">{name}</span>
                  <span className="text-xl font-bold type-data sm:text-2xl">{value}</span>
                </p>
              ))}
            </div>
            <span className="mt-4 block h-2 overflow-clip rounded-full bg-current/15">
              <span className="block h-full w-2/3 rounded-full bg-(--c) transition-colors duration-300" />
            </span>
            <span className="mt-5 inline-block rounded-(--r) bg-(--c) px-6 py-2.5 font-bold text-(--on-c) transition-[border-radius,background-color] duration-300">JOGAR</span>
          </div>
        </div>
      </div>
    </DemoWindow>
  );
}
