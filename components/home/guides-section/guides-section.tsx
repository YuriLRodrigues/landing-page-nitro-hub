import Link from "next/link";
import type { ComponentType } from "react";

import { Container } from "@/components/ui/container";

import { type Guide, GUIDES } from "@/lib/guides";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

import { FpsArt } from "./fps-art";
import { GuideRow } from "./guide-row";
import { StartupArt } from "./startup-art";
import { StretchArt } from "./stretch-art";

/** `wide`: o desenho ocupa a linha toda, embaixo do texto. O gráfico precisa de largura; as telas, não. */
const ART: Record<string, { Art: ComponentType; wide?: boolean; className?: string }> = {
  "melhorar-desempenho-windows": { Art: StartupArt, className: "max-sm:aspect-4/3" },
  "aumentar-fps": { Art: FpsArt, wide: true, className: "sm:aspect-[2.4] lg:col-span-2 lg:aspect-[3.1]" },
  "tela-esticada-valorant": { Art: StretchArt },
};

/** Só as seções numeradas do guia são passos ("1. Veja o que está pesando"). */
const stepsOf = (guide: Guide) => guide.sections.flatMap(({ title }) => title.match(/^\d+\. (.+)$/)?.[1] ?? []);
const SHOWN = 3;

/** Os guias como um sumário: os primeiros passos de cada um e o assunto dele acontecendo. */
export function GuidesSection() {
  return (
    <section id="guias" aria-labelledby="guides-title" className="relative py-24 sm:py-32">
      <Container>
        <h2 id="guides-title" className="unveil max-w-[14em] text-[clamp(2rem,4.4vw,4rem)] type-display">
          Guias para melhorar o desempenho do PC
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">Passo a passo para Windows 11 e 10, do jeito manual e com o NITRO HUB.</p>

        <ul className="mt-12 lg:mt-14">
          {GUIDES.map((guide) => {
            const steps = stepsOf(guide);
            const more = steps.length - SHOWN;
            const { Art, wide, className } = ART[guide.slug] ?? {};
            return (
              <GuideRow
                key={guide.slug}
                className={cn(
                  "group/guide relative grid gap-x-14 gap-y-7 border-t border-border py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]",
                  !wide && "items-center",
                )}
              >
                <div className={cn("max-lg:order-2", wide && "lg:col-span-2 lg:grid lg:grid-cols-subgrid")}>
                  <h3 className="text-[clamp(1.45rem,2.5vw,2.15rem)] type-title">
                    <Link
                      href={`/guias/${guide.slug}`}
                      className="after:absolute after:-inset-x-3 after:inset-y-2 after:z-10 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
                    >
                      {guide.title}
                      <ArrowUpRight
                        className="ml-2 inline size-[0.85em] text-flame transition-transform duration-300 ease-out-expo group-data-live/guide:translate-x-1 group-data-live/guide:-translate-y-1"
                        aria-hidden
                      />
                    </Link>
                  </h3>
                  <div className={cn("mt-5", wide && "lg:mt-1.5")}>
                    <ol className="space-y-2.5 text-muted-foreground">
                      {steps.slice(0, SHOWN).map((step, index) => (
                        <li key={step} className="flex gap-3.5 leading-snug">
                          <span className="w-3 shrink-0 font-bold text-primary-soft tabular-nums" aria-hidden>
                            {index + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                    {more > 0 ? (
                      <p className="mt-4 pl-6.5 font-semibold">
                        E mais {more} {more === 1 ? "passo" : "passos"}
                      </p>
                    ) : null}
                  </div>
                </div>
                {Art ? (
                  <div className={cn("@container relative aspect-[16/9.4] overflow-clip rounded-3xl inset-ring inset-ring-white/8 sm:rounded-4xl", className)} aria-hidden>
                    <Art />
                  </div>
                ) : null}
              </GuideRow>
            );
          })}
        </ul>
        <p className="border-t border-border pt-5 text-sm text-muted-foreground">Desenhos ilustrativos, com números de exemplo.</p>
      </Container>
    </section>
  );
}
