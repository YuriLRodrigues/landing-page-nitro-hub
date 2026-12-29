"use client";

import { type KeyboardEvent, useState } from "react";

import { cn } from "@/lib/utils";
import { Pin, PinOff } from "lucide-react";

import { DemoButton, DemoWindow, Readout } from "./kit";

const PAGES = ["Sensores", "Overlay", "Limpeza", "Check-up", "Modo jogo"];
const ACTIONS = [
  { name: "Busca rápida", keys: "Ctrl+K" },
  { name: "Mostrar ou ocultar o menu", keys: "Ctrl+B" },
  { name: "Ir para o Início", keys: "Alt+Home" },
  { name: "Tela cheia", keys: "F11" },
];
const NAMES: Record<string, string> = { " ": "Espaço", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };

/** Favoritos no topo do menu e atalhos que a pessoa troca apertando a combinação. */
export function KeysDemo() {
  const [pinned, setPinned] = useState(["Overlay", "Modo jogo"]);
  const [keys, setKeys] = useState(ACTIONS.map((action) => action.keys));
  const [listening, setListening] = useState<number>();
  const [problem, setProblem] = useState<string>();

  const listen = (index?: number) => {
    setListening(index);
    setProblem(undefined);
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    // Tab continua saindo do botão: ninguém fica preso esperando uma combinação.
    if (listening !== index || event.key === "Tab" || ["Control", "Shift", "Alt", "Meta"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    if (event.key === "Escape") {
      listen();
      return;
    }
    const lone = /^F\d{1,2}$/.test(event.key);
    if (!lone && !event.ctrlKey && !event.altKey) {
      setProblem("Use Ctrl ou Alt junto com a tecla, para não atrapalhar quando você digita.");
      return;
    }
    const key = NAMES[event.key] ?? (event.key.length === 1 ? event.key.toUpperCase() : event.key);
    const combo = [event.ctrlKey && "Ctrl", event.altKey && "Alt", event.shiftKey && "Shift", key].filter(Boolean).join("+");
    const owner = keys.findIndex((used, i) => used === combo && i !== index);
    if (owner >= 0) {
      setProblem(`${combo} já é de “${ACTIONS[owner]?.name}”.`);
      return;
    }
    setKeys((all) => all.map((old, i) => (i === index ? combo : old)));
    listen();
  };

  const changed = keys.some((value, index) => value !== ACTIONS[index]?.keys);

  return (
    <DemoWindow
      path="Atalhos"
      caption="Demonstração: aqui os atalhos não abrem nada. O navegador fica com algumas combinações, como Ctrl+W."
      aside={
        <>
          <Readout value={String(pinned.length)} text={pinned.length === 1 ? "favorito no topo do menu" : "favoritos no topo do menu"} />
          <ul className="-mx-3" aria-label="Páginas do menu">
            {[...pinned, ...PAGES.filter((page) => !pinned.includes(page))].map((page) => {
              const place = pinned.indexOf(page);
              const Icon = place >= 0 ? PinOff : Pin;
              return (
                <li key={page} className={cn("flex min-h-12 items-center gap-3 rounded-xl pl-3", place >= 0 && "bg-flame/10 not-first:mt-1")}>
                  <span className={cn("flex-1", place >= 0 && "font-bold")}>{page}</span>
                  {place >= 0 ? <kbd className="font-sans text-sm font-semibold text-flame-core">Ctrl+{place + 1}</kbd> : null}
                  <button
                    type="button"
                    aria-label={place >= 0 ? `Tirar ${page} dos Favoritos` : `Fixar ${page} em Favoritos`}
                    onClick={() => setPinned((list) => (place >= 0 ? list.filter((name) => name !== page) : [...list, page]))}
                    className="grid size-12 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-foreground/8 hover:text-foreground"
                  >
                    <Icon className="size-4.5" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      }
    >
      <p className="text-lg font-bold">Clique num atalho e aperte a combinação nova</p>
      <ul className="mt-5 divide-y divide-border">
        {ACTIONS.map(({ name }, index) => (
          <li key={name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
            <span>{name}</span>
            <button
              type="button"
              aria-label={listening === index ? `${name}: aperte a combinação` : `${name}: ${keys[index]}. Trocar`}
              onClick={() => listen(listening === index ? undefined : index)}
              onBlur={() => listening === index && listen()}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                "min-h-12 min-w-44 cursor-pointer rounded-xl border px-4 font-bold transition-colors",
                listening === index ? "border-flame bg-flame/15 text-flame-core" : "border-foreground/20 hover:border-flame/60",
              )}
            >
              {listening === index ? "Aperte as teclas…" : keys[index]}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex min-h-12 flex-wrap items-center justify-between gap-4">
        <p className={cn("flex-1 basis-60 leading-snug", problem ? "text-warn" : "text-muted-foreground")} role="status">
          {problem ?? (listening === undefined ? "O app avisa quando a combinação já é de outra ação." : "Esc cancela.")}
        </p>
        {changed ? (
          <DemoButton quiet onClick={() => setKeys(ACTIONS.map((action) => action.keys))}>
            Voltar ao padrão
          </DemoButton>
        ) : null}
      </div>
    </DemoWindow>
  );
}
