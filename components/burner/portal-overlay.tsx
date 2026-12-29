import type { CSSProperties, Ref } from "react";

import { FrameGraph } from "@/components/hud/frame-graph";
import { OVERLAY_COLORS } from "@/components/hud/overlay-store";

import { cn } from "@/lib/utils";

import type { FrameStats } from "./frame-meter";

/** Uso e temperatura não dá para medir pelo navegador: são de exemplo, e o cartão diz isso. */
const EXAMPLE = [
  { name: "GPU", values: ["97%", "66 °C"] },
  { name: "CPU", values: ["41%", "71 °C"] },
];

export const whole = (value: number | undefined) => (value === undefined ? "--" : Math.round(value).toString());
export const decimal = (value: number | undefined) => (value === undefined ? "--" : value.toFixed(1).replace(".", ","));

/** O mesmo número no meio do anel e no overlay: só o tamanho muda, por isso um pousa em cima do outro. */
export function Fps({ value, ref, className }: { value: number | undefined; ref?: Ref<HTMLParagraphElement>; className?: string }) {
  return (
    <p
      ref={ref}
      className={cn("flex w-fit items-baseline gap-[0.08em] leading-[0.9] font-extrabold tracking-[-0.03em] whitespace-nowrap font-stretch-expanded tabular-nums", className)}
    >
      {whole(value)}
      <span className="text-[0.26em] font-bold tracking-normal text-primary-soft">FPS</span>
    </p>
  );
}

/** Cada linha entra na sua vez, conforme `--build` vai de 0 a 1. Sem a cena, já nasce montada. */
const row = (order: number): CSSProperties => ({
  opacity: `clamp(0, var(--build, 1) * 4 - ${order}, 1)`,
  transform: `translateX(calc((1 - clamp(0, var(--build, 1) * 4 - ${order}, 1)) * 1rem))`,
  willChange: "transform, opacity",
});

type PortalOverlayProps = {
  stats: FrameStats | null;
  /** Onde o número do anel pousa. */
  fpsRef: Ref<HTMLParagraphElement>;
  graph: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** O overlay do app por cima do jogo, com o FPS de verdade desta página. */
export function PortalOverlay({ stats, fpsRef, graph, className, ref }: PortalOverlayProps) {
  return (
    <div ref={ref} className={cn("w-full max-w-[20.5rem] rounded-xl bg-black/70 p-4 text-white type-data lg:max-w-[23rem] lg:p-6", className)}>
      <Fps ref={fpsRef} value={stats?.fps} className="text-5xl sm:text-6xl lg:text-7xl" />
      <div className="mt-3 h-8 sm:h-11 lg:h-14" style={row(0)}>
        {graph ? <FrameGraph color={OVERLAY_COLORS[0]?.value ?? "#fff"} className="size-full" /> : null}
      </div>
      <dl className="mt-3 space-y-1 text-base font-semibold lg:text-xl">
        <div className="flex gap-3" style={row(0.8)}>
          <dt className="w-18 font-bold text-primary-soft lg:w-24">1% low</dt>
          <dd>{whole(stats?.low)}</dd>
          <dd className="ml-auto whitespace-nowrap">
            {decimal(stats?.ms)} <span className="font-normal text-white/75">ms</span>
          </dd>
        </div>
        {EXAMPLE.map(({ name, values }, index) => (
          <div key={name} className="flex gap-3" style={row(1.5 + index * 0.6)}>
            <dt className="w-18 font-bold text-primary-soft lg:w-24">{name}</dt>
            {values.map((value) => (
              <dd key={value} className="whitespace-nowrap last:ml-auto">
                {value}
              </dd>
            ))}
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm leading-snug text-white/75 lg:mt-3" style={row(3)}>
        FPS medido nesta página. GPU e CPU de exemplo.
      </p>
    </div>
  );
}
