"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { prefersStill } from "@/components/motion/use-scene";
import { Container } from "@/components/ui/container";

import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

import { CAUSES, MATCHES, slicesOf } from "./matches";

const SLICES = MATCHES.map((_, index) => slicesOf(index));

/** Tempo que a partida fica na ordem em que aconteceu antes de ser separada por causa, em ms. */
const READ_MS = 1100;

/** Uma partida cortada em 100 pedaços. Eles se separam por causa, e a resposta aparece no tamanho de cada monte. */
export function BottleneckSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(1);
  const [sorted, setSorted] = useState(true);
  const match = MATCHES[selected] ?? MATCHES[0];
  const slices = SLICES[selected] ?? [];
  const timer = useRef(0);

  const play = (delay = READ_MS) => {
    window.clearTimeout(timer.current);
    if (!prefersStill()) {
      setSorted(false);
      timer.current = window.setTimeout(() => setSorted(true), delay);
    }
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersStill()) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          observer.disconnect();
          play(1600);
        }
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer.current);
    };
  }, []);

  const groups = CAUSES.map(({ name, color }, cause) => ({
    name,
    color,
    value: match.share[cause] ?? 0,
    start: match.share.slice(0, cause).reduce<number>((a, b) => a + b, 0),
  })).filter(({ value }) => value > 0);

  return (
    <section id="gargalo" aria-labelledby="bottleneck-title" className="relative overflow-clip py-24 sm:py-32">
      <Container>
        <h2 id="bottleneck-title" className="unveil max-w-[13em] text-[clamp(2.1rem,6.2vw,5.6rem)] type-display">
          Descubra o que está segurando o seu FPS
        </h2>
        <div className="mt-8 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
            Jogue uma partida com o detector ligado. Ele corta a partida em pedaços, vê qual peça mandou no ritmo em cada um e junta tudo numa resposta.
          </p>
          <div role="group" aria-label="Partida de exemplo" className="flex flex-wrap gap-2">
            {MATCHES.map(({ id, name }, index) => (
              <button
                key={id}
                type="button"
                aria-pressed={index === selected}
                onClick={() => {
                  setSelected(index);
                  play();
                }}
                className={cn(
                  "min-h-11 cursor-pointer rounded-full px-4 text-[0.9375rem] font-semibold transition-[background-color,color,scale] duration-150 active:scale-[0.97]",
                  index === selected ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:bg-[#292940] hover:text-foreground",
                )}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </Container>

      <div ref={ref} className="relative mt-14 px-3 sm:px-6" aria-hidden>
        <div className="relative h-[clamp(11rem,34vh,20rem)]">
          {slices.map(({ cause, height, at, sorted: place }) => (
            <span
              key={at}
              className="absolute bottom-0 left-0 flex h-full w-[1%] items-end justify-center transition-transform duration-[1100ms] ease-[cubic-bezier(0.65,0,0.15,1)]"
              style={{ transform: `translateX(${(sorted ? place : at) * 100}%)`, transitionDelay: `${at * 5}ms` }}
            >
              <span
                className="block w-3/4 rounded-t-full transition-[height,background-color] duration-700 ease-out-expo"
                style={{
                  height: `${height * 100}%`,
                  background: `linear-gradient(to top, ${CAUSES[cause]?.color}, ${CAUSES[cause]?.color}59)`,
                }}
              />
            </span>
          ))}
        </div>
        <div className="relative mt-4 h-14 type-data">
          <p className={cn("absolute inset-x-0 flex justify-between text-sm text-muted-foreground transition-opacity duration-300", sorted && "opacity-0")}>
            <span>Começo da partida</span>
            <span>Fim</span>
          </p>
          {groups.map(({ name, color, value, start }) => (
            <p
              key={name}
              className={cn(
                "absolute top-0 origin-left leading-tight whitespace-nowrap transition-[opacity,translate] duration-500 ease-out-expo",
                sorted ? "opacity-100 delay-[1100ms]" : "translate-y-3 opacity-0",
                value < 12 && "max-sm:hidden",
              )}
              style={start > 80 ? { right: `${100 - start - value}%`, textAlign: "right" } : { left: `${start}%` }}
            >
              <span className="block text-xl font-extrabold font-stretch-expanded sm:text-3xl" style={{ color }}>
                {value}%
              </span>
              <span className="text-sm text-muted-foreground">{name}</span>
            </p>
          ))}
        </div>
      </div>

      <Container className="mt-12">
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end" aria-live="polite">
          <p key={match.id} className="animate-settle text-[clamp(1.9rem,4.4vw,3.75rem)] type-display">
            {match.verdict}
          </p>
          <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground sm:min-h-[5.5rem] lg:justify-self-end">{match.advice}</p>
        </div>
        <p className="sr-only">
          Partida de exemplo, {match.name}: {groups.map(({ name, value }) => `${name}, ${value}% do tempo`).join("; ")}.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">Partidas de exemplo. No app, os pedaços são os da sua.</p>
          <Link href="/recursos/engasgos-e-gargalo" prefetch={false} className="group inline-flex min-h-11 items-center gap-2 font-semibold text-flame-core">
            Como o detector funciona
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </Container>
    </section>
  );
}
