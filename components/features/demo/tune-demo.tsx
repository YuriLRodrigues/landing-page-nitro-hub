"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { Lock, LockOpen } from "lucide-react";

import { DemoButton, DemoWindow, Readout, Slider, ToggleRow } from "./kit";
import { useCalm } from "./use-demo";

const START = { power: 100, core: 0, memory: 0 };
type Tuning = typeof START;
/** Só para a demonstração: a partir daqui o verificador de exemplo acusa erro. */
const UNSTABLE = { core: 150, memory: 900 };

const plus = (value: number) => (value > 0 ? `+${value} MHz` : `${value} MHz`);

/** Overclock: o risco alto começa trancado, o verificador confere e reiniciar desfaz. */
export function TuneDemo() {
  const calm = useCalm();
  const [tuning, setTuning] = useState<Tuning>(START);
  const [open, setOpen] = useState(false);
  const [test, setTest] = useState<"none" | "running" | "ok" | "fail">("none");

  useEffect(() => {
    if (test !== "running") {
      return;
    }
    const timer = setTimeout(() => setTest(tuning.core > UNSTABLE.core || tuning.memory > UNSTABLE.memory ? "fail" : "ok"), calm ? 0 : 1800);
    return () => clearTimeout(timer);
  }, [test, tuning, calm]);

  const set = (change: Partial<Tuning>) => {
    setTuning((old) => ({ ...old, ...change }));
    setTest("none");
  };
  const touched = tuning.power !== START.power || tuning.core !== 0 || tuning.memory !== 0;
  const text =
    test === "running"
      ? "Verificando a estabilidade…"
      : test === "ok"
        ? "O verificador de exemplo não achou erros."
        : test === "fail"
          ? "O verificador acusou erros: volte um pouco."
          : touched
            ? "no núcleo da GPU, só até reiniciar o PC"
            : "Tudo no padrão de fábrica.";

  return (
    <DemoWindow
      path="NITRO DESEMPENHO › Overclock"
      caption="Demonstração com valores de exemplo: não são recomendação, e cada placa aguenta um valor diferente."
      aside={
        <>
          <Readout value={tuning.core > 0 ? `+${tuning.core}` : "0"} unit="MHz" tone={test === "fail" ? "bad" : test === "ok" ? "ok" : undefined} text={text} />
          <div className="flex flex-wrap gap-3">
            <DemoButton onClick={() => setTest("running")} disabled={test === "running"}>
              INICIAR VERIFICAÇÃO
            </DemoButton>
            <DemoButton
              quiet
              disabled={!touched}
              onClick={() => {
                set(START);
                setOpen(false);
              }}
            >
              Reiniciar o PC
            </DemoButton>
          </div>
        </>
      }
    >
      <Zone name="Seguro" color="bg-ok" text="Ler os sensores e rodar o verificador de estabilidade." />
      <Zone name="Risco moderado" color="bg-warn" text="Limites de energia e de clock.">
        <Slider label="Limite de energia" value={tuning.power} min={70} max={110} step={5} output={`${tuning.power}%`} onChange={(power) => set({ power })} />
      </Zone>
      <Zone
        name="Risco alto"
        color="bg-bad"
        text="Clock do núcleo e da memória."
        icon={open ? <LockOpen className="size-5 text-bad" aria-hidden /> : <Lock className="size-5 text-bad" aria-hidden />}
      >
        <div className="-mx-3">
          <ToggleRow
            kind="check"
            checked={open}
            onChange={(on) => {
              setOpen(on);
              if (!on) {
                set({ core: 0, memory: 0 });
              }
            }}
          >
            <span className="font-semibold">Entendo os riscos</span>
          </ToggleRow>
        </div>
        <div className="grid gap-x-8 gap-y-3 @2xl:grid-cols-2">
          <Slider label="Núcleo" value={tuning.core} min={0} max={250} step={10} output={plus(tuning.core)} disabled={!open} onChange={(core) => set({ core })} />
          <Slider label="Memória" value={tuning.memory} min={0} max={1500} step={50} output={plus(tuning.memory)} disabled={!open} onChange={(memory) => set({ memory })} />
        </div>
      </Zone>
    </DemoWindow>
  );
}

function Zone({ name, color, text, icon, children }: { name: string; color: string; text: string; icon?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="flex gap-5 pb-7 last:pb-0">
      <span className={cn("w-1.5 shrink-0 rounded-full", color)} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2.5 text-lg font-bold">
          {name}
          {icon}
        </p>
        <p className="text-[0.9375rem] text-muted-foreground">{text}</p>
        {children ? <div className="mt-4 space-y-3">{children}</div> : null}
      </div>
    </section>
  );
}
