"use client";

import { useEffect, useState } from "react";

import type { FrameStats } from "@/components/burner/frame-meter";
import { listenToFrames } from "@/components/burner/meter-loop";

import { cn } from "@/lib/utils";
import { X } from "lucide-react";

import { FrameGraph } from "./frame-graph";
import { changeOverlay, useOverlayLook } from "./overlay-store";

const decimal = (value: number) => value.toFixed(1).replace(".", ",");

type PageHudProps = {
  /** Aparece depois que esta seção passa. */
  after: string;
  /** Some enquanto uma destas está na tela: elas usam o canto de baixo no celular. */
  avoid: readonly string[];
};

/**
 * O overlay da própria página: encaixa na barra do topo (no celular, no canto de baixo) quando a cena do overlay termina e
 * acompanha a leitura com os frames de verdade do navegador. O que a pessoa montou na demonstração vale aqui.
 */
export function PageHud({ after, avoid }: PageHudProps) {
  const { items, color, hidden } = useOverlayLook();
  const [stats, setStats] = useState<FrameStats | null>(null);
  const [passed, setPassed] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const shown = passed && !hidden;

  useEffect(() => {
    const el = document.getElementById(after);
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => entry && setPassed(!entry.isIntersecting), {
      // A área observada vai do topo da tela para baixo, sem fim: só deixa de tocar nela a seção que já passou.
      rootMargin: "0px 0px 1000000px 0px",
    });
    const onScreen = new Set<Element>();
    const corner = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? onScreen.add(entry.target) : onScreen.delete(entry.target)));
      setBlocked(onScreen.size > 0);
    });
    observer.observe(el);
    avoid.forEach((selector) => document.querySelectorAll(selector).forEach((target) => corner.observe(target)));
    return () => {
      observer.disconnect();
      corner.disconnect();
    };
  }, [after, avoid]);

  useEffect(() => (shown ? listenToFrames({ stats: setStats }) : undefined), [shown]);

  const has = (id: (typeof items)[number]) => items.includes(id);
  return (
    <aside
      aria-label="Overlay desta página, medido agora"
      inert={!shown}
      className={cn(
        "fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-[55] flex h-12 items-center gap-2.5 rounded-xl bg-black/80 pr-1 pl-3.5 text-white type-data transition-[opacity,translate,scale,visibility] duration-700 ease-out-expo",
        "xl:top-5 xl:right-[calc(max(1.25rem,50vw-40rem)+11.6rem)] xl:bottom-auto xl:left-auto xl:rounded-full xl:pl-4",
        !shown && "invisible translate-y-8 scale-90 opacity-0 xl:translate-y-16 xl:scale-125",
        blocked && "max-xl:invisible max-xl:translate-y-8 max-xl:opacity-0",
      )}
    >
      {has("fps") ? (
        <p className="flex items-baseline gap-1.5">
          <span className="min-w-[3ch] text-right text-lg leading-none font-extrabold">{stats ? Math.round(stats.fps) : "--"}</span>
          <span className="text-sm font-bold transition-colors duration-300" style={{ color }}>
            FPS
          </span>
        </p>
      ) : null}
      {has("graph") ? <FrameGraph key={color} color={color} className="h-6 w-14" /> : null}
      {has("ms") && !has("graph") ? <p className="text-sm font-semibold">{stats ? decimal(stats.ms) : "--"} ms</p> : null}
      {has("low") && !(has("fps") && has("graph")) ? <p className="text-sm font-semibold whitespace-nowrap">1% low {stats ? Math.round(stats.low) : "--"}</p> : null}
      <button
        type="button"
        onClick={() => changeOverlay({ hidden: true })}
        aria-label="Esconder o overlay da página"
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-white/70 transition-colors hover:bg-white/15 hover:text-white"
      >
        <X className="size-4" aria-hidden />
      </button>
    </aside>
  );
}
