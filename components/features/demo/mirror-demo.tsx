"use client";

import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";

import { Photo } from "@/components/ui/photo";

import scene from "@/assets/pista.webp";
import { cn } from "@/lib/utils";
import { FileText, FolderOpen, Gamepad2, MousePointer2 } from "lucide-react";

import { DemoButton, DemoWindow, ToggleRow } from "./kit";
import { PhoneFrame } from "./phone";

const ICONS = [
  { name: "Jogos", Icon: Gamepad2 },
  { name: "Arquivos", Icon: FolderOpen },
  { name: "Notas", Icon: FileText },
];
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] };
const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));

/** Espelhar no celular: ver e controlar são permissões separadas. Com o controle ligado, o toque move o ponteiro do PC. */
export function MirrorDemo() {
  const [sharing, setSharing] = useState(true);
  const [control, setControl] = useState(false);
  const [cursor, setCursor] = useState({ x: 46, y: 58 });
  const [open, setOpen] = useState<string>();
  const from = useRef<{ x: number; y: number; moved: boolean }>(null);

  // Cada ícone ocupa uma faixa no alto, à esquerda da tela.
  const under = cursor.y > 14 && cursor.y < 46 ? ICONS[Math.floor((cursor.x - 3) / 19)]?.name : undefined;
  const move = (dx: number, dy: number) => setCursor(({ x, y }) => ({ x: clamp(x + dx, 97), y: clamp(y + dy, 92) }));
  const tap = () => setOpen(under);

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    from.current = { x: event.clientX, y: event.clientY, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const last = from.current;
    if (!last || !control) {
      return;
    }
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    if (last.moved || Math.hypot(dx, dy) > 4) {
      move(dx * 0.42, dy * 0.75);
      from.current = { x: event.clientX, y: event.clientY, moved: true };
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = ARROWS[event.key];
    if (step && control) {
      event.preventDefault();
      move(...step);
    }
  };

  const screen = (
    <div className="absolute inset-0 overflow-clip bg-black">
      <Photo src={scene} alt="" className="absolute inset-0 size-full object-cover opacity-70" />
      <div className="absolute inset-x-[3%] top-[18%] flex">
        {ICONS.map(({ name, Icon }) => (
          <span key={name} className={cn("grid w-[20%] justify-items-center rounded-[6%] py-[2%]", under === name && control && "bg-white/20")}>
            <Icon className="size-[clamp(1rem,6cqw,2.5rem)] text-white" strokeWidth={1.5} />
          </span>
        ))}
      </div>
      {open ? (
        <div className="absolute inset-x-[24%] top-[46%] bottom-[8%] rounded-[4%] bg-[#1c1b2e] p-[3%] shadow-2xl inset-ring inset-ring-white/20">
          <span className="block h-[8%] w-[30%] rounded-full bg-white/40" />
          <span className="mt-[6%] block h-[6%] w-[80%] rounded-full bg-white/15" />
          <span className="mt-[4%] block h-[6%] w-[62%] rounded-full bg-white/15" />
        </div>
      ) : null}
      <MousePointer2
        className="absolute size-[clamp(0.9rem,5cqw,1.75rem)] -translate-x-[15%] -translate-y-[12%] fill-white stroke-black stroke-1 drop-shadow"
        style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
      />
    </div>
  );

  return (
    <DemoWindow
      path="Painel no celular › Espelhar e controlar"
      caption="Demonstração: arraste o dedo ou o mouse no celular, ou use as setas do teclado."
      aside={
        <>
          <div>
            <p className="text-[clamp(1.6rem,4.6cqw,2.5rem)] type-title">
              {sharing ? (control ? "O toque move o ponteiro do PC" : "O celular só vê a tela") : "Nenhum celular conectado"}
            </p>
            <div className="-mx-3 mt-5">
              <ToggleRow
                kind="switch"
                checked={sharing}
                onChange={(on) => {
                  setSharing(on);
                  setControl(false);
                }}
              >
                <span className="block font-semibold">Ver a tela</span>
                <span className="block text-[0.9375rem] text-muted-foreground">Pelo navegador do celular</span>
              </ToggleRow>
              <ToggleRow
                kind="switch"
                checked={control}
                onChange={(on) => {
                  setControl(on);
                  setSharing(sharing || on);
                }}
              >
                <span className="block font-semibold">Controlar mouse e teclado</span>
                <span className="block text-[0.9375rem] text-muted-foreground">Vem desligado</span>
              </ToggleRow>
            </div>
          </div>
          <DemoButton
            quiet
            className="self-start"
            disabled={!sharing}
            onClick={() => {
              setSharing(false);
              setControl(false);
            }}
          >
            PARAR
          </DemoButton>
        </>
      }
    >
      <div className="grid items-center gap-7 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
        <div aria-hidden>
          <div className="@container relative aspect-video overflow-clip rounded-xl border-6 border-[#26263c]">
            {screen}
            {sharing ? (
              <p className="absolute top-0 left-1/2 -translate-x-1/2 rounded-b-lg bg-warn px-3 py-1 text-xs font-bold whitespace-nowrap text-black">1 celular conectado</p>
            ) : null}
          </div>
          <div className="mx-auto h-5 w-[14%] bg-[#1b1b2c]" />
          <div className="mx-auto h-1.5 w-[34%] rounded-full bg-[#2e2e47]" />
        </div>
        <PhoneFrame>
          {sharing ? (
            <div className="flex h-full flex-col gap-3">
              <div className="@container relative aspect-video overflow-clip rounded-lg" aria-hidden>
                {screen}
              </div>
              <button
                type="button"
                disabled={!control}
                aria-label="Área de toque: arraste ou use as setas para mover o ponteiro, e Enter para clicar"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={() => {
                  if (from.current && !from.current.moved) {
                    tap();
                  }
                  from.current = null;
                }}
                onPointerCancel={() => (from.current = null)}
                onKeyDown={onKeyDown}
                onClick={(event) => event.detail === 0 && tap()}
                className={cn(
                  "grid flex-1 place-items-center rounded-2xl border border-dashed border-foreground/25 px-4 text-center text-[0.9375rem] leading-snug text-muted-foreground transition-colors select-none",
                  control ? "cursor-grab touch-none bg-flame/10 active:cursor-grabbing active:bg-flame/15" : "cursor-not-allowed",
                )}
              >
                {control ? "Arraste para mover, toque para clicar" : "Ligue o controle para usar o toque"}
              </button>
              <p className="flex justify-between gap-1.5 text-center text-xs font-semibold text-muted-foreground" aria-hidden>
                {["Esc", "Tab", "Win", "◀", "▶"].map((key) => (
                  <span key={key} className="flex-1 rounded-md bg-foreground/8 py-2">
                    {key}
                  </span>
                ))}
              </p>
            </div>
          ) : (
            <p className="grid h-full place-items-center px-4 text-center leading-snug text-muted-foreground">Conexão encerrada. Para voltar, é preciso um código novo.</p>
          )}
        </PhoneFrame>
      </div>
    </DemoWindow>
  );
}
