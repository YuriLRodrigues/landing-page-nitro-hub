"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { Container } from "@/components/ui/container";

import { cn } from "@/lib/utils";
import { ArrowRight, Lock, LockOpen } from "lucide-react";

import { NitroGauge } from "./nitro-gauge";

/** As três áreas do overclock. `needle`: ângulo do ponteiro no manômetro (-135 a 135). `risk`: tremor e névoa, de 0 a 1. */
const LEVELS = [
  { name: "Seguro", what: "Leitura dos sensores e verificador de estabilidade. Não muda nada na placa.", needle: -84, risk: 0, dot: "bg-ok" },
  { name: "Risco moderado", what: "Limite de energia e de clock.", needle: 14, risk: 0.4, dot: "bg-warn" },
  { name: "Risco alto", what: "Clock do núcleo e da memória. Fica trancado até você confirmar que entende os riscos.", needle: 104, risk: 1, dot: "bg-bad" },
] as const;
/** Trancado, o ponteiro só encosta no começo do vermelho. */
const LOCKED = { needle: 64, risk: 0.62 };

const HOLD_MS = 1100;

/** O manômetro responde ao nível escolhido. O de risco alto só abre segurando o botão, como no app: de propósito. */
export function OverclockSection() {
  const [level, setLevel] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [holding, setHolding] = useState(false);
  const timer = useRef(0);
  const current = LEVELS[level] ?? LEVELS[0];
  const locked = level === 2 && !unlocked;

  const hold = () => {
    if (!holding) {
      setHolding(true);
      timer.current = window.setTimeout(() => {
        setUnlocked(true);
        setHolding(false);
      }, HOLD_MS);
    }
  };
  const release = () => {
    window.clearTimeout(timer.current);
    setHolding(false);
  };

  return (
    <section id="overclock" aria-labelledby="overclock-title" className="relative overflow-clip pt-10 pb-20 lg:py-16">
      <div className="relative -ml-[45%] w-[150%] [mask-image:linear-gradient(180deg,transparent,#000_14%,#000_80%,transparent)] sm:-ml-[22%] sm:w-[125%] lg:-ml-[3%] lg:w-[69%] lg:[mask-image:linear-gradient(90deg,transparent,#000_16%,#000_77%,transparent),linear-gradient(180deg,transparent,#000_12%,#000_84%,transparent)] lg:[mask-composite:intersect]">
        <NitroGauge angle={locked ? LOCKED.needle : current.needle} risk={locked ? LOCKED.risk : current.risk} />
      </div>

      <Container className="relative lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-end">
        <div className="lg:w-[37%] xl:w-[36%]">
          <h2 id="overclock-title" className="unveil text-[clamp(2.1rem,4.1vw,3.9rem)] type-display">
            Overclock com o risco à vista
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
            Para placas NVIDIA. O ajuste vale só até reiniciar o PC, a não ser que você peça para manter.
          </p>
          <Link href="/recursos/overclock" prefetch={false} className="group mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-flame-core">
            Como funciona o overclock
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
          </Link>

          <div role="group" aria-label="Nível de risco" className="mt-4 space-y-1.5">
            {LEVELS.map(({ name, what, dot }, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={level === index}
                onClick={() => setLevel(index)}
                className={cn(
                  "group/level relative flex w-full cursor-pointer gap-3.5 rounded-2xl px-4 py-3.5 text-left transition-colors duration-300",
                  level === index ? "bg-white/9" : "hover:bg-white/5",
                )}
              >
                <span className={cn("mt-1.5 size-3 shrink-0 rounded-full transition-[scale] duration-300 ease-ui", dot, level === index && "scale-130")} aria-hidden />
                <span>
                  <span className="block text-lg leading-snug font-bold">{name}</span>
                  <span
                    className={cn(
                      "mt-0.5 block text-[0.9375rem] leading-relaxed text-pretty transition-colors duration-300",
                      level === index ? "text-foreground/85" : "text-muted-foreground",
                    )}
                  >
                    {what}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="mt-3 min-h-12 pl-4">
            {level === 2 ? (
              <button
                type="button"
                onPointerDown={hold}
                onPointerUp={release}
                onPointerLeave={release}
                onPointerCancel={release}
                onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && hold()}
                onKeyUp={release}
                onBlur={release}
                onContextMenu={(e) => e.preventDefault()}
                disabled={unlocked}
                className="relative inline-flex min-h-12 cursor-pointer touch-none items-center gap-2.5 overflow-clip rounded-full border border-bad/60 px-5 font-semibold transition-[scale,background-color] duration-200 select-none active:scale-[0.98] disabled:cursor-default disabled:bg-bad/20"
              >
                <span
                  className={cn("absolute inset-0 origin-left bg-bad/45 transition-transform", holding ? "scale-x-100 ease-linear" : "scale-x-0 duration-300")}
                  style={holding ? { transitionDuration: `${HOLD_MS}ms` } : undefined}
                  aria-hidden
                />
                {unlocked ? <LockOpen className="relative size-4 text-bad" aria-hidden /> : <Lock className="relative size-4 text-bad" aria-hidden />}
                <span className="relative" aria-live="polite">
                  {unlocked ? "Aberto. No app, quem decide é você" : "Segure para confirmar"}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
