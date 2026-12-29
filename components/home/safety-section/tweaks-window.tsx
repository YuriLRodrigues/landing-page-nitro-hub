"use client";

import { useEffect, useRef, useState } from "react";

import { NitroLogo } from "@/components/brand/nitro-logo";
import { prefersStill } from "@/components/motion/use-scene";

import { cn } from "@/lib/utils";
import { ArrowRight, Check, Minus, RotateCcw, ShieldCheck, Square, X, Zap } from "lucide-react";

/** Ajustes que a página Otimização tem de verdade, com o valor de antes e o de depois. */
const TWEAKS = [
  { name: "Plano de energia", before: "Equilibrado", after: "Alto desempenho" },
  { name: "Modo de Jogo", before: "Desligado", after: "Ligado" },
  { name: "Gravação do Game Bar", before: "Ligada", after: "Desligada" },
  { name: "Agendamento de GPU", before: "Desligado", after: "Ligado" },
  { name: "Aceleração do mouse", before: "Ligada", after: "Desligada" },
];
const UNTOUCHED = ["Defender", "VBS", "UAC", "Windows Update"];

/** Uma linha muda de cada vez, de cima para baixo. */
const STEP_MS = 130;
const HOLD_MS = 2600;

/**
 * A tela de ajustes do Windows, com o antes e o depois lado a lado. Ao chegar na tela, ela aplica, devolve tudo e aplica de
 * novo, uma vez só; depois disso (ou no primeiro clique) quem manda é a pessoa. Sem JavaScript, fica com tudo aplicado.
 */
export function TweaksWindow() {
  const [applied, setApplied] = useState(true);
  const [touched, setTouched] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const stop = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  useEffect(() => {
    const el = root.current;
    if (!el || prefersStill()) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.isIntersecting) {
          observer.disconnect();
          timers.current = [window.setTimeout(() => setApplied(false), 500), window.setTimeout(() => setApplied(true), 500 + HOLD_MS)];
        }
      },
      { threshold: 0.55 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      stop();
    };
  }, []);

  const set = (next: boolean) => {
    stop();
    setTouched(true);
    setApplied(next);
  };

  return (
    <div
      ref={root}
      className="relative flex h-full flex-col overflow-clip rounded-3xl bg-[linear-gradient(180deg,#1b1b2b,#12121d_38%)] shadow-[0_40px_120px_-50px_rgb(74_61_255/0.55)] inset-ring inset-ring-white/9 sm:rounded-4xl"
    >
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-white/7 px-4 text-sm font-semibold sm:px-6" aria-hidden>
        <NitroLogo size={26} />
        NITRO HUB
        <span className="ml-auto flex gap-5 text-muted-foreground">
          <Minus className="size-4" />
          <Square className="size-3.5" />
          <X className="size-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-7 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div>
            <h3 className="text-xl type-title sm:text-2xl">Mostra o que muda e guarda a volta</h3>
            <p className="mt-1.5 text-[0.9375rem] text-muted-foreground" aria-live={touched ? "polite" : "off"}>
              {applied ? "5 ajustes aplicados. O valor antigo ficou guardado." : "Tudo como estava antes."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => set(!applied)}
            className={cn(
              "relative inline-flex min-h-12 w-54 cursor-pointer items-center justify-center overflow-clip rounded-full text-[0.9375rem] font-bold transition-[scale,background-color] duration-300 active:scale-[0.97]",
              applied ? "bg-white/11 hover:bg-white/18" : "bg-primary-strong hover:bg-[#7060ff]",
            )}
          >
            <span
              className={cn("inline-flex items-center gap-2 transition-[translate,opacity] duration-400 ease-ui", !applied && "-translate-y-8 opacity-0")}
              aria-hidden={!applied}
            >
              <RotateCcw className={cn("size-4 transition-[rotate] duration-700 ease-ui", !applied && "-rotate-360")} aria-hidden />
              Restaurar originais
            </span>
            <span
              className={cn("absolute inline-flex items-center gap-2 transition-[translate,opacity] duration-400 ease-ui", applied && "translate-y-8 opacity-0")}
              aria-hidden={applied}
            >
              <Zap className="size-4" aria-hidden />
              Aplicar 5 ajustes
            </span>
          </button>
        </div>

        <table className="mt-6 w-full border-separate border-spacing-0 text-left max-sm:block">
          <thead className="text-sm text-muted-foreground max-sm:sr-only">
            <tr>
              <th className="pb-2 font-medium">Ajuste</th>
              <th className="pb-2 font-medium">Antes</th>
              <th className="pb-2 font-medium">Agora</th>
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {TWEAKS.map(({ name, before, after }, index) => (
              <tr
                key={name}
                className="relative max-sm:grid max-sm:grid-cols-[auto_1fr] max-sm:gap-x-2 max-sm:border-t max-sm:border-white/7 max-sm:py-3 *:sm:border-t *:sm:border-white/7 *:sm:py-3.5"
                style={{ "--wait": `${index * STEP_MS}ms` } as React.CSSProperties}
              >
                <th scope="row" className="font-semibold max-sm:col-span-2">
                  {name}
                </th>
                <td className="text-muted-foreground max-sm:text-[0.9375rem]">
                  {before}
                  <ArrowRight className="ml-2 inline size-3.5 sm:hidden" aria-hidden />
                </td>
                <td className="font-semibold max-sm:text-[0.9375rem]">
                  <span className="relative grid overflow-clip">
                    <span
                      className={cn(
                        "col-start-1 row-start-1 flex items-center gap-2 text-ok transition-[translate,opacity] delay-(--wait) duration-500 ease-ui",
                        !applied && "-translate-y-full opacity-0",
                      )}
                      aria-hidden={!applied}
                    >
                      <Check className="size-4 shrink-0" aria-hidden />
                      {after}
                    </span>
                    <span
                      className={cn(
                        "col-start-1 row-start-1 flex items-center gap-2 transition-[translate,opacity] delay-(--wait) duration-500 ease-ui",
                        applied && "translate-y-full opacity-0",
                      )}
                      aria-hidden={applied}
                    >
                      <RotateCcw className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                      {before}
                    </span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-white/7 pt-5 text-[0.9375rem]">
          <p className="font-semibold">Nisto ele não mexe</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground">
            {UNTOUCHED.map((name) => (
              <li key={name} className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-flame" aria-hidden />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
