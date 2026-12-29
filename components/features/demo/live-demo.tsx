"use client";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";
import { BellRing } from "lucide-react";

import { DemoButton, DemoWindow, Readout, Slider, Trace } from "./kit";
import { number, useCalm, useOnScreen, useTicks } from "./use-demo";

type Sensor = { name: string; unit: string; base: number; swing: number; max: number; decimals?: number; /** Limite do alerta, para as temperaturas. */ limit?: number };

const SENSORS: Sensor[] = [
  { name: "Temperatura da GPU", unit: "°C", base: 71, swing: 7, max: 100, limit: 80 },
  { name: "Temperatura da CPU", unit: "°C", base: 66, swing: 9, max: 100, limit: 85 },
  { name: "Uso da GPU", unit: "%", base: 93, swing: 6, max: 100 },
  { name: "Clock da CPU", unit: "GHz", base: 4.9, swing: 0.3, max: 6, decimals: 1 },
  { name: "Ventoinha da GPU", unit: "RPM", base: 1640, swing: 210, max: 2600 },
  { name: "Consumo da GPU", unit: "W", base: 186, swing: 24, max: 280 },
];

const HISTORY = 48;
/** A leitura de um sensor num segundo: sempre a mesma conta, para o servidor e o navegador mostrarem o mesmo. */
const read = ({ base, swing }: Sensor, index: number, t: number) => base + swing * (Math.sin(t / 7 + index * 1.7) * 0.6 + Math.sin(t / 2.3 + index) * 0.4);

/** Sensores ao vivo: escolha um para ver o gráfico e mexa no limite do alerta. */
export function SensorsDemo() {
  const id = useId();
  const calm = useCalm();
  const [ref, visible] = useOnScreen<HTMLElement>();
  const t = 60 + useTicks(visible && !calm);
  const [selected, setSelected] = useState(0);
  const [limits, setLimits] = useState(() => SENSORS.map(({ limit }) => limit));
  const sensor = SENSORS[selected] ?? SENSORS[0]!;
  const limit = limits[selected];
  const history = Array.from({ length: HISTORY }, (_, i) => read(sensor, selected, t - HISTORY + 1 + i));
  const now = history[HISTORY - 1] ?? 0;
  const hot = limit !== undefined && now > limit;

  return (
    <DemoWindow
      ref={ref}
      path="NITRO HUB › Sensores"
      caption="Demonstração com valores de exemplo, atualizados a cada segundo como no app."
      aside={
        <>
          <div>
            <p className={cn("text-[clamp(3.75rem,17cqw,8.5rem)] type-display leading-[0.86]", hot && "text-warn")}>
              {number(now, sensor.decimals)}
              <span className="ml-[0.2em] text-[0.3em] tracking-normal">{sensor.unit}</span>
            </p>
            <p className="mt-4 text-lg text-muted-foreground">{sensor.name}</p>
          </div>
          {limit === undefined ? (
            <p className="max-w-sm leading-relaxed text-muted-foreground">Escolha uma temperatura para mexer no limite do alerta.</p>
          ) : (
            <div>
              <Slider
                label="Avisar acima de"
                value={limit}
                min={60}
                max={95}
                output={`${limit} °C`}
                onChange={(value) => setLimits((all) => all.map((old, index) => (index === selected ? value : old)))}
              />
              <p
                className={cn("mt-2 flex min-h-12 items-center gap-3 font-semibold transition-opacity duration-300", hot ? "text-warn" : "text-muted-foreground")}
                aria-live="polite"
              >
                <BellRing className="size-5 shrink-0" aria-hidden />
                {hot ? "Passou do limite: você recebe o aviso" : "Dentro do limite"}
              </p>
            </div>
          )}
        </>
      }
    >
      <Trace
        id={`${id}-s`}
        points={history.map((value) => (value / sensor.max - 0.4) / 0.6)}
        limit={limit === undefined ? undefined : (limit / sensor.max - 0.4) / 0.6}
        tone={hot ? "warn" : undefined}
        className="h-36 sm:h-48"
      />
      <ul className="-mx-3 mt-5 grid gap-x-4 @2xl:grid-cols-2">
        {SENSORS.map((item, index) => {
          const value = read(item, index, t);
          const over = limits[index] !== undefined && value > limits[index];
          return (
            <li key={item.name}>
              <button
                type="button"
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className={cn(
                  "flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-left transition-colors",
                  index === selected ? "bg-flame/12" : "hover:bg-foreground/5",
                )}
              >
                <span className="text-[0.9375rem]">{item.name}</span>
                <span className={cn("font-bold whitespace-nowrap type-data", over && "text-warn")}>
                  {number(value, item.decimals)} {item.unit}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </DemoWindow>
  );
}

const IDLE = 46;
const STRESS_SECONDS = 60;
/** Sobe rápido no começo e devagar perto do teto; depois de parar, esfria. */
const heat = (k: number) => IDLE + 46 * (1 - Math.exp(-k / 13));

/** Stress test: a temperatura sobe e o teste para sozinho no limite que a pessoa escolheu. */
export function StressDemo() {
  const id = useId();
  const calm = useCalm();
  const [ref, visible] = useOnScreen<HTMLElement>();
  const [limit, setLimit] = useState(85);
  const [startedAt, setStartedAt] = useState(0);
  const ticks = useTicks(visible && !calm, 200);

  const stopsAt = Array.from({ length: STRESS_SECONDS }, (_, k) => k).find((k) => heat(k) >= limit) ?? STRESS_SECONDS;
  const end = stopsAt + 16;
  const k = calm ? end : Math.min(end, ticks - startedAt);
  const temperature = (at: number) => (at <= stopsAt ? heat(at) : IDLE + (heat(stopsAt) - IDLE) * Math.exp(-(at - stopsAt) / 9));
  const stopped = k >= stopsAt;
  const points = Array.from({ length: k + 1 }, (_, i) => temperature(i));
  const scale = (value: number) => (value - 40) / 60;

  return (
    <DemoWindow
      ref={ref}
      path="NITRO DESEMPENHO › Stress test"
      caption="Demonstração acelerada, com temperaturas de exemplo."
      aside={
        <>
          <Readout
            value={number(temperature(k))}
            unit="°C"
            tone={!stopped && temperature(k) > limit - 5 ? "warn" : undefined}
            text={stopped ? `Chegou a ${limit} °C e o teste parou sozinho.` : "CPU e GPU no máximo."}
          />
          <div className="space-y-4">
            <Slider
              label="Parar em"
              value={limit}
              min={70}
              max={90}
              output={`${limit} °C`}
              onChange={(value) => {
                setLimit(value);
                setStartedAt(ticks);
              }}
            />
            <DemoButton onClick={() => setStartedAt(ticks)} disabled={!stopped || calm}>
              INICIAR
            </DemoButton>
          </div>
        </>
      }
    >
      <div className="relative h-64 @4xl:h-full @4xl:min-h-80">
        <div className="absolute inset-0" style={{ width: `${(k / end) * 100}%` }}>
          <Trace id={`${id}-h`} points={points.map(scale)} className="size-full" />
        </div>
        <p
          className="absolute inset-x-0 border-t border-dashed border-warn pt-1.5 text-sm font-semibold text-warn transition-[top] duration-200"
          style={{ top: `${(1 - scale(limit)) * 100}%` }}
        >
          <span className="absolute right-0 bottom-1.5">Limite de {limit} °C</span>
        </p>
      </div>
    </DemoWindow>
  );
}
