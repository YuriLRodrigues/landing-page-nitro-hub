"use client";

import { type CSSProperties, type ReactNode, useState } from "react";

import { FrametimeGraph } from "@/components/mockups/frametime-graph";
import { GameScene } from "@/components/mockups/game-scene";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

type ItemId = "fps" | "ms" | "low" | "graph" | "gpu" | "vram" | "cpu" | "ram" | "clock";

/** Valores de exemplo. `values`: número e unidade, na ordem em que aparecem. */
const ITEMS: { id: ItemId; name: string; label: string; values: [string, string][] }[] = [
  { id: "fps", name: "FPS", label: "FPS", values: [["144", ""]] },
  { id: "ms", name: "Frametime", label: "Frametime", values: [["6,9", "ms"]] },
  { id: "low", name: "1% low", label: "1% low", values: [["118", ""]] },
  { id: "graph", name: "Gráfico", label: "", values: [] },
  {
    id: "gpu",
    name: "GPU",
    label: "GPU",
    values: [
      ["97", "%"],
      ["64", "°C"],
      ["182", "W"],
    ],
  },
  { id: "vram", name: "VRAM", label: "VRAM", values: [["7,8", "GB"]] },
  {
    id: "cpu",
    name: "CPU",
    label: "CPU",
    values: [
      ["41", "%"],
      ["71", "°C"],
      ["5,1", "GHz"],
    ],
  },
  { id: "ram", name: "RAM", label: "RAM", values: [["14,2", "GB"]] },
  { id: "clock", name: "Hora", label: "Hora", values: [["21:47", ""]] },
];

const COLORS = [
  { name: "Violeta", value: "#b7aeff" },
  { name: "Azul", value: "#7cc4ff" },
  { name: "Verde", value: "#5fe3a1" },
  { name: "Amarelo", value: "#ffd166" },
];

const LAYOUTS = [
  { id: "vertical", name: "Vertical" },
  { id: "horizontal", name: "Horizontal" },
] as const;

type LayoutId = (typeof LAYOUTS)[number]["id"];

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="min-w-0">
      <p className="text-sm font-semibold text-muted-foreground" aria-hidden>
        {label}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

const pillClassName = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors";

function Pill({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        pillClassName,
        pressed ? "border-flame/50 bg-flame/15 text-flame-core" : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/** Brinquedo que mostra o que dá para mudar no overlay: itens, layout e cor, por cima de uma cena de jogo desenhada. */
export function OverlayStudio({ className }: { className?: string }) {
  const [shown, setShown] = useState<ReadonlySet<ItemId>>(new Set<ItemId>(["fps", "ms", "low", "graph", "gpu", "cpu"]));
  const [layout, setLayout] = useState<LayoutId>("vertical");
  const [color, setColor] = useState("#b7aeff");

  const toggle = (id: ItemId) =>
    setShown((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });

  const items = ITEMS.filter(({ id }) => shown.has(id));
  const horizontal = layout === "horizontal";

  return (
    <figure className={cn("min-w-0", className)}>
      <div className="overflow-hidden rounded-3xl glass sm:rounded-4xl">
        <div className="relative aspect-[4/5] overflow-hidden bg-black sm:aspect-[2/1] lg:aspect-[2.35/1]">
          <GameScene />
          <div
            className={cn(
              "absolute top-3 left-3 rounded-lg bg-black/70 text-white type-data sm:top-6 sm:left-6",
              horizontal ? "right-3 flex flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2.5 sm:right-auto sm:max-w-[calc(100%-3rem)]" : "w-[17.5rem] space-y-1 p-4 sm:w-72",
              items.length === 0 && "hidden",
            )}
            style={{ "--label": color } as CSSProperties}
          >
            {items.map(({ id, label, values }) =>
              id === "graph" ? (
                <FrametimeGraph key={id} color={color} className={horizontal ? "w-28" : "my-2 h-9 w-full"} />
              ) : (
                <p key={id} className={cn("flex items-baseline text-[0.9375rem] leading-snug sm:text-base", horizontal ? "gap-2" : "gap-3", id === "fps" && !horizontal && "pb-1")}>
                  <span className={cn("font-bold text-(--label)", !horizontal && "w-[4.75rem] shrink-0")}>{label}</span>
                  <span className={cn("flex gap-3 font-semibold", id === "fps" && !horizontal && "text-4xl leading-none font-extrabold font-stretch-expanded")}>
                    {values.map(([value, unit]) => (
                      <span key={value} className="whitespace-nowrap">
                        {value}
                        {unit ? <span className="font-normal text-white/70"> {unit}</span> : null}
                      </span>
                    ))}
                  </span>
                </p>
              ),
            )}
          </div>
          <p className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-black/70 px-3.5 py-2 text-sm text-white/85 sm:right-6 sm:bottom-6">
            <kbd className="font-sans font-semibold text-white">Ctrl+Shift+O</kbd> liga e desliga
          </p>
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:gap-10">
          <Group label="Itens">
            {ITEMS.map(({ id, name }) => (
              <Pill key={id} pressed={shown.has(id)} onClick={() => toggle(id)}>
                {shown.has(id) ? <Check className="size-4" aria-hidden /> : null}
                {name}
              </Pill>
            ))}
          </Group>
          <Group label="Layout">
            {LAYOUTS.map(({ id, name }) => (
              <Pill key={id} pressed={layout === id} onClick={() => setLayout(id)}>
                {name}
              </Pill>
            ))}
          </Group>
          <Group label="Cor">
            {COLORS.map(({ name, value }) => (
              <button
                key={value}
                type="button"
                aria-pressed={color === value}
                aria-label={name}
                onClick={() => setColor(value)}
                className={cn("grid size-11 cursor-pointer place-items-center rounded-full border transition-colors", color === value ? "border-foreground/70" : "border-border")}
              >
                <span className="grid size-7 place-items-center rounded-full text-background" style={{ backgroundColor: value }}>
                  {color === value ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
                </span>
              </button>
            ))}
          </Group>
        </div>
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Ilustração com números de exemplo. No app também dá para mudar posição, tamanho, fonte, nome e ordem de cada item.
      </figcaption>
    </figure>
  );
}
