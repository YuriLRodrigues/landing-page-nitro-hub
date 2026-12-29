"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { Check, TriangleAlert } from "lucide-react";

import { DemoButton, DemoWindow, Readout, ToggleRow, toneText, type Tone } from "./kit";
import { number, useCalm, useOnScreen } from "./use-demo";

export type RunRow = {
  name: string;
  detail: string;
  /** O que aparece à direita antes e depois da vez deste item. */
  before?: string;
  after?: string;
  tone?: Tone;
  /** Quanto o item soma no número grande. */
  amount?: number;
  /** Barra de 0 a 1 embaixo do nome. */
  bar?: number;
  /** Já vem marcado para a segunda etapa. */
  picked?: boolean;
  /** Fica no lugar de `after` depois da segunda etapa. */
  applied?: string;
};

export type RunConfig = {
  path: string;
  caption: string;
  readout: { base?: number; decimals?: number; unit?: string; mode?: "sum" | "max"; idle: string; busy: string; done: string; tone?: Tone };
  run: string;
  rows: RunRow[];
  /** Botão que desfaz tudo, item por item. */
  undo?: string;
  /** Segunda etapa: a pessoa marca e confirma. */
  pick?: { action: string; text: string; done: string };
};

type Phase = "idle" | "running" | "done" | "undoing" | "applied";
const STEP_MS = 430;

/** Um trabalho do app acontecendo item por item: check-up, limpeza, Modo jogo, atualizações, drivers e portas COM. */
export function RunDemo({ config }: { config: RunConfig }) {
  const { rows, readout, pick } = config;
  const calm = useCalm();
  const [ref, visible] = useOnScreen<HTMLElement>();
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);
  const [picked, setPicked] = useState<ReadonlySet<number>>(() => initialPicks(rows));

  // Roda sozinha uma vez, quando aparece.
  if (visible && !started) {
    setStarted(true);
    setPhase("running");
  }

  const moving = phase === "running" || phase === "undoing";
  useEffect(() => {
    if (!moving) {
      return;
    }
    const end = phase === "running" ? rows.length : 0;
    const timer = setTimeout(
      () => {
        const next = calm ? end : count + Math.sign(end - count);
        setCount(next);
        if (next === end) {
          setPhase(phase === "running" ? "done" : "idle");
        }
      },
      calm ? 0 : STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [moving, phase, count, calm, rows.length]);

  const start = () => {
    setPicked(initialPicks(rows));
    setCount(0);
    setPhase("running");
  };

  const choosing = Boolean(pick) && (phase === "done" || phase === "applied");
  const counted = rows.filter((_, index) => (choosing ? picked.has(index) : index < count)).map(({ amount = 0 }) => amount);
  const value = readout.mode === "max" ? Math.max(0, ...counted) : counted.reduce((sum, n) => sum + n, readout.base ?? 0);
  const text = phase === "applied" && pick ? pick.done : choosing && pick ? pick.text : phase === "done" ? readout.done : phase === "idle" ? readout.idle : readout.busy;

  return (
    <DemoWindow
      ref={ref}
      path={config.path}
      caption={config.caption}
      aside={
        <>
          <Readout value={number(value, readout.decimals)} unit={readout.unit} tone={phase === "done" ? readout.tone : undefined} text={text} />
          <div className="flex flex-wrap gap-3">
            {phase === "done" && pick ? (
              <DemoButton onClick={() => setPhase("applied")} disabled={picked.size === 0}>
                {pick.action}
              </DemoButton>
            ) : phase === "done" && config.undo ? (
              <DemoButton onClick={() => setPhase("undoing")}>{config.undo}</DemoButton>
            ) : (
              <DemoButton onClick={start} disabled={moving}>
                {config.run}
              </DemoButton>
            )}
          </div>
        </>
      }
    >
      <ul className={cn(!choosing && "divide-y divide-border")}>
        {rows.map((row, index) => {
          const done = index < count;
          const active = phase === "running" && index === count;
          const applied = phase === "applied" && picked.has(index);
          const status = applied ? (row.applied ?? row.after) : done ? row.after : row.before;
          const body = (
            <span className="flex items-center gap-4">
              {choosing ? null : <Mark done={done} active={active} tone={row.tone} />}
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-semibold">{row.name}</span>
                <span className="block text-[0.9375rem] leading-snug text-muted-foreground">{row.detail}</span>
                {row.bar === undefined ? null : (
                  <span className="mt-2 block h-1.5 overflow-clip rounded-full bg-foreground/10">
                    <span
                      className={cn(
                        "block h-full origin-left rounded-full transition-transform duration-700 ease-ui",
                        row.tone === "bad" ? "bg-bad" : row.tone === "warn" ? "bg-warn" : "bg-flame",
                      )}
                      style={{ transform: `scaleX(${done ? row.bar : 0})` }}
                    />
                  </span>
                )}
              </span>
              {status ? (
                <span
                  key={status}
                  className={cn(
                    "max-w-[45%] shrink-0 text-right text-[0.9375rem] leading-snug font-semibold text-balance type-data",
                    row.bar === undefined ? undefined : "min-w-18",
                    applied ? "text-ok" : done ? (toneText(row.tone) ?? "text-flame-core") : "text-muted-foreground",
                  )}
                >
                  {status}
                </span>
              ) : null}
            </span>
          );
          return (
            <li
              key={row.name}
              className={choosing ? undefined : cn("py-3.5 transition-opacity duration-300 first:pt-0 last:pb-0", phase === "running" && !done && !active && "opacity-60")}
            >
              {choosing && phase === "done" ? (
                <ToggleRow
                  kind="check"
                  checked={picked.has(index)}
                  onChange={(on) =>
                    setPicked((current) => {
                      const next = new Set(current);
                      if (on) {
                        next.add(index);
                      } else {
                        next.delete(index);
                      }
                      return next;
                    })
                  }
                >
                  {body}
                </ToggleRow>
              ) : choosing ? (
                <div className="flex min-h-14 flex-col justify-center px-3 py-2.5">{body}</div>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </DemoWindow>
  );
}

const initialPicks = (rows: RunRow[]) => new Set(rows.flatMap(({ picked }, index) => (picked ? [index] : [])));

function Mark({ done, active, tone }: { done: boolean; active: boolean; tone?: Tone }) {
  const alert = tone === "warn" || tone === "bad";
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-300",
        done ? (tone === "bad" ? "bg-bad/15 text-bad" : alert ? "bg-warn/15 text-warn" : "bg-flame/15 text-flame-core") : "bg-foreground/8",
      )}
      aria-hidden
    >
      {done ? (
        alert ? (
          <TriangleAlert className="size-4" />
        ) : (
          <Check className="size-4" strokeWidth={3} />
        )
      ) : active ? (
        <span className="size-4 animate-spin rounded-full border-2 border-foreground/25 border-t-flame" />
      ) : null}
    </span>
  );
}
