"use client";

import { Fragment, useId, useState } from "react";

import { cn } from "@/lib/utils";

import { DemoWindow, Picker, Readout, toneText, type Tone, Trace } from "./kit";

export type SheetRow = {
  label: string;
  value: string;
  /** Segunda coluna, para comparar. */
  other?: string;
  tone?: Tone;
  /** Texto curto embaixo: o caminho para mudar ou a explicação. */
  hint?: string;
};

export type SheetTab = {
  label: string;
  figure: { value: string; unit?: string; tone?: Tone; text: string };
  rows: SheetRow[];
  /** Desenho do frametime, de 0 a 1. */ trace?: number[];
};

export type SheetConfig = { path: string; caption: string; pickLabel: string; columns?: [string, string]; tabs: SheetTab[] };

/** Fichas e comparações: atual e recomendado, esta partida e a média, e os dados de cada peça. */
export function SheetDemo({ config }: { config: SheetConfig }) {
  const id = useId();
  const [tab, setTab] = useState(0);
  const current = config.tabs[tab] ?? config.tabs[0];
  if (!current) {
    return null;
  }
  const { columns } = config;

  return (
    <DemoWindow
      path={config.path}
      caption={config.caption}
      aside={
        <>
          <Picker label={config.pickLabel} options={config.tabs.map(({ label }) => label)} value={tab} onChange={setTab} />
          <Readout value={current.figure.value} unit={current.figure.unit} tone={current.figure.tone} text={current.figure.text} />
        </>
      }
    >
      {current.trace ? <Trace id={`${id}-t`} points={current.trace} tone={current.figure.tone} className="mb-7 h-24 sm:h-28" /> : null}
      <table className={cn("w-full border-collapse text-left", columns && "table-fixed")}>
        <thead className={columns ? undefined : "sr-only"}>
          <tr className="text-sm text-muted-foreground">
            <th scope="col" className={cn("pb-3 font-semibold", columns && "w-[36%]")}>
              Item
            </th>
            <th scope="col" className="pb-3 pl-2 text-right font-semibold">
              {columns?.[0] ?? "Valor"}
            </th>
            {columns ? (
              <th scope="col" className="w-[35%] pb-3 pl-2 text-right font-semibold">
                {columns[1]}
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {current.rows.map(({ label, value, other, tone, hint }) => (
            <Fragment key={label}>
              <tr className="border-t border-border align-top">
                <th scope="row" className={cn("pt-3.5 pr-2 leading-snug font-semibold", hint ? "pb-1" : "pb-3.5")}>
                  {label}
                </th>
                <td className={cn("pt-3.5 pl-2 text-right leading-snug font-semibold text-balance type-data", toneText(tone) ?? (columns ? undefined : "text-flame-core"))}>
                  {value}
                </td>
                {columns ? <td className="pt-3.5 pl-2 text-right leading-snug text-balance text-muted-foreground type-data">{other}</td> : null}
              </tr>
              {/* O caminho ganha a linha inteira: numa coluna estreita ele viraria uma torre de palavras */}
              {hint ? (
                <tr>
                  <td colSpan={3} className="pb-3.5 text-sm leading-snug text-pretty text-muted-foreground">
                    {hint}
                  </td>
                </tr>
              ) : null}
            </Fragment>
          ))}
        </tbody>
      </table>
    </DemoWindow>
  );
}
