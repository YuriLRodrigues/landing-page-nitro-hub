"use client";

import { useId, useState } from "react";

import { Smartphone } from "lucide-react";

import { DemoButton, DemoWindow, Picker, Trace } from "./kit";
import { FakeQr, PhoneFrame } from "./phone";
import { number, useCalm, useOnScreen, useTicks } from "./use-demo";

const VIEWS = ["Jogo", "Sensores", "Segunda tela"];
const wobble = (t: number, i: number) => Math.sin(t / 5 + i * 2) * 0.6 + Math.sin(t / 1.9 + i) * 0.4;

/** Painel no celular: as telas do painel e o link que pode ser trocado, derrubando quem estava conectado. */
export function PhoneDemo() {
  const id = useId();
  const calm = useCalm();
  const [ref, visible] = useOnScreen<HTMLElement>();
  const [view, setView] = useState(0);
  const [link, setLink] = useState(1);
  const [connected, setConnected] = useState(true);
  const t = 40 + useTicks(visible && connected && !calm);

  const fps = Math.round(144 + wobble(t, 0) * 6);
  const rows: [string, string, number][] = [
    ["CPU", `${number(68 + wobble(t, 1) * 4)} °C`, 0.41 + wobble(t, 1) * 0.08],
    ["GPU", `${number(71 + wobble(t, 2) * 3)} °C`, 0.93 + wobble(t, 2) * 0.05],
    ["RAM", `${number(14.2 + wobble(t, 3) * 0.2, 1)} GB`, 0.44 + wobble(t, 3) * 0.02],
    ["VRAM", `${number(7.8 + wobble(t, 4) * 0.2, 1)} GB`, 0.65 + wobble(t, 4) * 0.02],
  ];

  return (
    <DemoWindow
      ref={ref}
      path="Painel no celular"
      caption="Demonstração com valores de exemplo. O código desenhado aqui não leva a lugar nenhum."
      aside={
        <>
          <div>
            <p className="text-[clamp(1.6rem,4.6cqw,2.5rem)] type-title">{connected ? "O celular mostra o PC, sem mexer nele" : "Quem tinha o link antigo saiu"}</p>
            <div className="mt-7">
              <Picker label="Tela do painel" options={VIEWS} value={view} onChange={setView} />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <DemoButton
              quiet
              disabled={!connected}
              onClick={() => {
                setLink((n) => n + 1);
                setConnected(false);
              }}
            >
              GERAR LINK NOVO
            </DemoButton>
            {connected ? null : <DemoButton onClick={() => setConnected(true)}>Ler o código novo</DemoButton>}
          </div>
        </>
      }
    >
      <div className="grid items-center gap-8 @xl:grid-cols-[minmax(0,1fr)_minmax(0,18.5rem)]">
        <div className="grid justify-items-center gap-5 text-center @max-xl:order-2">
          <FakeQr seed={link} className="size-40 rounded-2xl sm:size-52" />
          <p className="max-w-64 leading-snug text-pretty text-muted-foreground">Leia o QR code com o celular na mesma rede. O link tem uma chave secreta.</p>
        </div>
        <PhoneFrame>
          {!connected ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center" role="status">
              <Smartphone className="size-10 text-muted-foreground" aria-hidden />
              <p className="text-xl font-bold">Acesso encerrado</p>
              <p className="text-[0.9375rem] leading-snug text-muted-foreground">Este link foi trocado no PC.</p>
            </div>
          ) : view === 0 ? (
            <div>
              <p className="text-[5.25rem] type-display leading-[0.85]">{fps}</p>
              <p className="mt-2 font-bold text-primary-soft">FPS</p>
              <Trace id={`${id}-p`} points={Array.from({ length: 40 }, (_, i) => 0.6 + wobble(t - 40 + i, 0) * 0.28)} className="mt-6 h-24" />
              <dl className="mt-6 grid grid-cols-2 gap-4">
                {[
                  ["1% low", String(fps - 27)],
                  ["Frametime", `${number(1000 / fps, 1)} ms`],
                ].map(([name, value]) => (
                  <div key={name}>
                    <dt className="text-sm text-muted-foreground">{name}</dt>
                    <dd className="text-2xl font-bold type-data">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : view === 1 ? (
            <ul className="space-y-6 pt-3">
              {rows.map(([name, value, use]) => (
                <li key={name}>
                  <p className="flex items-baseline justify-between">
                    <span className="font-semibold">{name}</span>
                    <span className="text-xl font-bold type-data">{value}</span>
                  </p>
                  <div className="mt-2.5 h-2 overflow-clip rounded-full bg-foreground/12" aria-hidden>
                    <div
                      className="h-full origin-left rounded-full bg-linear-to-r from-primary to-flame transition-transform duration-700 ease-ui"
                      style={{ transform: `scaleX(${use})` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <dl className="flex h-full flex-col justify-between py-2">
              {[["FPS", String(fps)], ...rows.slice(0, 2)].map(([name, value]) => (
                <div key={name}>
                  <dt className="font-semibold text-primary-soft">{name}</dt>
                  <dd className="text-6xl type-display leading-none whitespace-nowrap">{String(value).replace(" °C", "°")}</dd>
                </div>
              ))}
            </dl>
          )}
        </PhoneFrame>
      </div>
    </DemoWindow>
  );
}
