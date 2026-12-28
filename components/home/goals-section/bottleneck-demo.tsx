"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

const PARTS = ["GPU", "CPU", "VRAM", "RAM", "Temperatura", "Trava de FPS"] as const;

/** Três partidas de exemplo. `share`: % do tempo em que cada peça limitou o jogo, na ordem de PARTS (soma 100). */
const MATCHES = [
  {
    id: "gpu",
    name: "Jogo pesado em 1440p",
    share: [92, 3, 0, 0, 0, 5],
    verdict: "GPU no limite",
    advice: "É o normal em jogo pesado: a placa está sendo bem usada. Para mais FPS, baixe a resolução ou os gráficos, ou ligue DLSS ou FSR.",
  },
  {
    id: "cpu",
    name: "Competitivo em 1080p",
    share: [18, 71, 0, 0, 0, 11],
    verdict: "Gargalo de CPU",
    advice: "O processador não acompanha a placa. Feche o que roda em segundo plano, reduza distância de visão e física e confira o XMP ou EXPO da RAM.",
  },
  {
    id: "heat",
    name: "Notebook quente",
    share: [31, 6, 0, 0, 60, 3],
    verdict: "Limitado por temperatura",
    advice: "O calor está derrubando o clock. Confira a ventilação, a poeira e a pasta térmica antes de pensar em trocar peça.",
  },
] as const;

/** O resultado do detector de gargalo em três partidas de exemplo: escolha uma e veja o veredito mudar. */
export function BottleneckDemo() {
  const [selected, setSelected] = useState(0);
  const match = MATCHES[selected] ?? MATCHES[0];
  const top = Math.max(...match.share);

  return (
    <figure className="min-w-0">
      <div className="rounded-3xl glass p-5 sm:rounded-4xl sm:p-8">
        <div role="group" aria-label="Partida de exemplo" className="flex flex-wrap gap-2">
          {MATCHES.map(({ id, name }, index) => (
            <button
              key={id}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={cn(
                "min-h-11 cursor-pointer rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors",
                index === selected ? "border-flame/50 bg-flame/15 text-flame-core" : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {name}
            </button>
          ))}
        </div>

        <p className="mt-8 text-[0.9375rem] text-muted-foreground">Quanto tempo cada peça limitou a partida</p>
        <dl className="mt-4 space-y-3">
          {PARTS.map((part, index) => {
            const value = match.share[index] ?? 0;
            const main = value === top;
            return (
              <div key={part} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3 sm:grid-cols-[7.5rem_minmax(0,1fr)_3.25rem]">
                <dt className={cn("text-[0.9375rem]", main ? "font-bold text-foreground" : "text-muted-foreground")}>{part}</dt>
                <div className="h-4 overflow-hidden rounded-full bg-background/80" aria-hidden>
                  <div
                    className={cn(
                      "h-full origin-left rounded-full transition-transform duration-500 ease-out",
                      main ? (match.id === "heat" ? "bg-[linear-gradient(90deg,#ff8a1f,#ffd98a)]" : "bg-[linear-gradient(90deg,#6150f0,#63b3ff_70%,#cbe9ff)]") : "bg-foreground/30",
                    )}
                    style={{ transform: `scaleX(${value / 100})` }}
                  />
                </div>
                <dd className={cn("text-right type-data", main ? "font-bold text-foreground" : "text-muted-foreground")}>{value}%</dd>
              </div>
            );
          })}
        </dl>

        <div className="mt-8 border-t border-border pt-6 sm:min-h-[10rem]" aria-live="polite">
          <p className="text-2xl type-title">{match.verdict}</p>
          <p className="mt-2.5 leading-relaxed text-pretty text-muted-foreground">{match.advice}</p>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">Ilustração com partidas de exemplo.</figcaption>
    </figure>
  );
}
