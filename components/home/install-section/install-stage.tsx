"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { NitroLogo } from "@/components/brand/nitro-logo";
import { prefersStill } from "@/components/motion/use-scene";

import { cn } from "@/lib/utils";
import { Check, FolderOpen, MousePointer2 } from "lucide-react";

type InstallStageProps = { steps: { title: string; body: ReactNode; extra?: ReactNode }[] };

const screen = "absolute inset-0 flex flex-col items-center justify-center p-5 transition-[opacity,scale,translate,visibility] duration-700 ease-out-expo sm:p-10";

/** Os três passos ao lado de um Windows desenhado, que muda junto com o passo que está na tela. */
export function InstallStage({ steps }: InstallStageProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStep(Number((entry.target as HTMLElement).dataset.step));
          }
        }
      },
      { rootMargin: "-55% 0px -44% 0px" },
    );
    listRef.current?.querySelectorAll("[data-step]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const state = (index: number) => cn(screen, index !== step && "invisible scale-95 opacity-0", index < step && "-translate-y-6", index > step && "translate-y-6");

  return (
    <div className="mt-12 grid gap-x-16 lg:mt-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className="z-10 max-lg:sticky max-lg:top-0 max-lg:-mx-4 max-lg:bg-background max-lg:px-4 max-lg:pt-22 max-lg:pb-4">
        <div className="lg:sticky lg:top-[calc(50svh-min(17rem,34svh)+2rem)]" aria-hidden>
          <div className="relative h-[17rem] overflow-clip rounded-3xl bg-[radial-gradient(120%_100%_at_80%_0%,#5a6bff,#2b22a8_42%,#0d0a3a)] shadow-[0_40px_90px_-40px_#4a3dff] sm:h-[24rem] sm:rounded-4xl lg:h-[min(34rem,68svh)]">
            <div className={state(0)}>
              <div className="w-full max-w-md rounded-2xl bg-[#1b1b27] p-4 shadow-[0_30px_70px_-20px_#000] sm:p-6">
                <p className="font-semibold">Downloads</p>
                <div className="mt-4 flex items-center gap-4">
                  <NitroLogo size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.9375rem] font-semibold sm:text-base">NitroHub-Setup.exe</p>
                    <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10">
                      <div key={step} className="animate-fill h-full w-full origin-left rounded-full bg-[linear-gradient(90deg,#7c6cff,#63b3ff)]" />
                    </div>
                  </div>
                  <FolderOpen className="size-5 text-white/70" />
                </div>
              </div>
            </div>

            <div className={state(1)}>
              <div className="relative w-full max-w-lg bg-[#0f5a9e] p-5 shadow-[0_30px_70px_-20px_#000] sm:p-8">
                <p className="text-[1.0625rem] sm:text-2xl">O Windows protegeu o computador</p>
                <p className="mt-4 w-fit rounded-sm text-[0.9375rem] underline underline-offset-4 sm:mt-6">Mais informações</p>
                <div className="mt-6 flex justify-end gap-2 text-[0.8125rem] font-semibold whitespace-nowrap sm:mt-12 sm:text-sm">
                  <span className="border-2 border-white px-3 py-2">Executar assim mesmo</span>
                  <span className="bg-white/15 px-3 py-2.5">Não executar</span>
                </div>
                <MousePointer2 key={step} className="animate-two-clicks absolute size-7 fill-white text-[#0b0b18] drop-shadow-lg" />
              </div>
            </div>

            <div className={state(2)}>
              <div className="grid justify-items-center gap-5 text-center">
                <div className="relative">
                  <NitroLogo size={112} />
                  <span className="absolute -right-2 -bottom-2 grid size-10 place-items-center rounded-full bg-ok text-background shadow-[0_0_0_5px_#2b22a8]">
                    <Check className="size-5" strokeWidth={3} />
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-white font-stretch-expanded sm:text-4xl">Pronto para jogar</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ol ref={listRef}>
        {steps.map(({ title, body, extra }, index) => (
          <li key={title} data-step={index} className="flex min-h-[40svh] flex-col justify-center py-8 lg:min-h-[56svh]">
            <h3 className={cn("text-[clamp(1.75rem,3.6vw,3rem)] type-display transition-colors duration-500", index !== step && "scene:text-muted-foreground")}>
              <button
                type="button"
                className="cursor-pointer text-left"
                onClick={(e) => e.currentTarget.closest("li")?.scrollIntoView({ block: "center", behavior: prefersStill() ? "auto" : "smooth" })}
              >
                <span className="sr-only">Passo {index + 1}: </span>
                {title}
              </button>
            </h3>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">{body}</p>
            {extra}
          </li>
        ))}
      </ol>
    </div>
  );
}
