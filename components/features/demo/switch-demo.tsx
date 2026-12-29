"use client";

import { useState } from "react";

import { DemoButton, DemoWindow, Picker, Readout, ToggleRow } from "./kit";

export type SwitchRow = { name: string; detail: string; on?: boolean; /** Aviso ao lado do nome. */ flag?: string };

export type SwitchTab = {
  label: string;
  kind: "switch" | "check";
  rows: SwitchRow[];
  /** O que o número grande conta: um item, vários e nenhum. */
  count: { one: string; many: string; none: string };
  /** Volta ao estado de partida. */
  reset: string;
};

export type SwitchConfig = { path: string; caption: string; tabs: SwitchTab[] };

/** Listas de ligar e desligar: otimizações, inicialização, apps para instalar e partes de um perfil. */
export function SwitchDemo({ config }: { config: SwitchConfig }) {
  const [tab, setTab] = useState(0);
  const [state, setState] = useState(() => config.tabs.map(initial));
  const current = config.tabs[tab] ?? config.tabs[0];
  const on = state[tab] ?? [];
  if (!current) {
    return null;
  }
  const total = on.filter(Boolean).length;
  const write = (next: boolean[]) => setState((all) => all.map((values, index) => (index === tab ? next : values)));
  const untouched = on.every((value, index) => value === Boolean(current.rows[index]?.on));

  return (
    <DemoWindow
      path={config.path}
      caption={config.caption}
      aside={
        <>
          <div className="space-y-8">
            {config.tabs.length > 1 ? <Picker label="Etapa" options={config.tabs.map(({ label }) => label)} value={tab} onChange={setTab} /> : null}
            <Readout value={String(total)} text={total === 0 ? current.count.none : total === 1 ? current.count.one : current.count.many} />
          </div>
          <DemoButton quiet className="self-start" disabled={untouched} onClick={() => write(initial(current))}>
            {current.reset}
          </DemoButton>
        </>
      }
    >
      <ul className="-mx-3 -my-2">
        {current.rows.map(({ name, detail, flag }, index) => (
          <li key={name}>
            <ToggleRow kind={current.kind} checked={Boolean(on[index])} onChange={(value) => write(on.map((old, i) => (i === index ? value : old)))}>
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 leading-snug font-semibold">
                {name}
                {flag ? <span className="rounded-full bg-warn/15 px-2.5 py-0.5 text-sm font-semibold text-warn">{flag}</span> : null}
              </span>
              <span className="block text-[0.9375rem] leading-snug text-muted-foreground">{detail}</span>
            </ToggleRow>
          </li>
        ))}
      </ul>
    </DemoWindow>
  );
}

const initial = ({ rows }: SwitchTab) => rows.map(({ on }) => Boolean(on));
