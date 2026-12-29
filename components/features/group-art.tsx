import type { ReactNode } from "react";

import { FrametimeGraph } from "@/components/mockups/frametime-graph";
import { GameScene } from "@/components/mockups/game-scene";

import type { GroupId } from "@/lib/features";
import { cn } from "@/lib/utils";
import { File, Folder, Search } from "lucide-react";

import styles from "./group-art.module.css";
import { OnScreen } from "./on-screen";

/** No jogo: o overlay por cima da corrida. */
function PlayArt() {
  return (
    <>
      <GameScene />
      <div className="absolute top-[8%] left-[4%] w-[min(17rem,46%)] rounded-xl bg-black/75 p-3 text-white type-data sm:p-5">
        <p className="flex items-baseline justify-between">
          <span className="font-bold text-primary-soft">FPS</span>
          <span className="text-[clamp(1.75rem,7cqw,3rem)] leading-none font-extrabold font-stretch-expanded">144</span>
        </p>
        <FrametimeGraph className="my-3 h-9" />
        {[
          ["1% low", "118"],
          ["GPU", "64 °C"],
          ["CPU", "71 °C"],
        ].map(([name, value]) => (
          <p key={name} className="flex justify-between leading-relaxed">
            <span className="font-bold text-primary-soft">{name}</span>
            <span className="font-semibold">{value}</span>
          </p>
        ))}
      </div>
    </>
  );
}

const ZONES = [
  { name: "Seguro", bar: "bg-ok", text: "text-ok" },
  { name: "Risco moderado", bar: "bg-warn", text: "text-warn" },
  { name: "Risco alto", bar: "bg-bad", text: "text-bad" },
];

/** Desempenho: uma régua só, com o risco marcado e a volta à vista. */
function RiskArt() {
  return (
    <div className="absolute inset-0 grid content-center gap-6 bg-[radial-gradient(90%_130%_at_20%_0%,#33266f,#16132f_60%,#0e0d1c)] px-[7%]">
      <p className="text-[clamp(1.25rem,4.4cqw,2.25rem)] type-title">O ajuste sobe até onde você deixar</p>
      <div className="relative py-5">
        <div className="grid grid-cols-3 gap-1.5">
          {ZONES.map(({ name, bar }) => (
            <span key={name} className={cn("h-3 first:rounded-l-full last:rounded-r-full", bar)} />
          ))}
        </div>
        <div className={cn(styles.handle, "absolute inset-0")}>
          <span className="absolute top-1/2 left-0 size-9 -translate-1/2 rounded-full border-[7px] border-white bg-primary-strong shadow-[0_6px_24px_#000]" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-[clamp(0.8rem,2.6cqw,1.05rem)] font-semibold">
        {ZONES.map(({ name, text }) => (
          <span key={name} className={text}>
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Uma volta completa em 240 pontos de largura, para emendar na cópia ao lado. */
const loop = (level: number, swing: number, turns: number, shift: number) =>
  Array.from({ length: 121 }, (_, i) => {
    const t = (i / 120) * Math.PI * 2;
    return `${i ? "L" : "M"}${i * 2} ${(level - (Math.sin(t * turns + shift) * 0.7 + Math.sin(t * (turns + 3) + shift) * 0.3) * swing).toFixed(1)}`;
  }).join("");

const LINES = [
  { name: "GPU", value: "71 °C", color: "var(--flame)", d: loop(34, 9, 2, 0) },
  { name: "CPU", value: "62 °C", color: "var(--primary-soft)", d: loop(62, 12, 3, 1.4) },
];

/** Sensores: as duas temperaturas correndo, com a leitura de agora na ponta. */
function SensorsArt() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(90%_130%_at_80%_0%,#14466f,#0c1d38_58%,#0a0f1e)]">
      <div className="absolute inset-y-0 left-0 w-[70%] overflow-clip mask-[linear-gradient(90deg,transparent,#000_25%)]">
        <svg viewBox="0 0 480 100" preserveAspectRatio="none" className={cn(styles.flow, "h-full w-[200%]")}>
          {LINES.flatMap(({ d, color, name }) =>
            [0, 240].map((x) => <path key={name + x} d={d} transform={`translate(${x})`} fill="none" stroke={color} strokeWidth="3" vectorEffect="non-scaling-stroke" />),
          )}
        </svg>
      </div>
      <div className="absolute inset-y-0 right-[5%] left-[73%] flex flex-col justify-center gap-[12%]">
        {LINES.map(({ name, value, color }) => (
          <p key={name} style={{ color }}>
            <span className="block font-semibold">{name}</span>
            <span className="block text-[clamp(1.5rem,6.4cqw,3.25rem)] type-display leading-none whitespace-nowrap">{value}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

const PULSE = Array.from({ length: 60 }, (_, i) => (i === 38 ? 88 : i === 37 || i === 39 ? 38 : 10 + ((i * 37) % 11)));

/** Diagnóstico: sessenta quadros, um engasgo e o nome de quem causou. */
function CauseArt() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(100%_130%_at_65%_100%,#4a3413,#1d1720_50%,#101019)]">
      <div className="absolute inset-x-[5%] top-[14%] bottom-0 flex items-end gap-[0.5%]">
        {PULSE.map((height, index) => (
          <span key={index} className={cn("flex-1 rounded-t-sm", height > 30 ? "bg-warn" : "bg-foreground/25")} style={{ height: `${height}%` }} />
        ))}
      </div>
      <span className="absolute top-[20%] left-[63.2%] size-3 -translate-1/2 rounded-full bg-warn">
        <span className={cn(styles.spike, "absolute inset-0 rounded-full border-2 border-warn")} />
      </span>
      <div className="absolute top-[13%] left-[5%] w-[52%]">
        <p className="text-[clamp(1.25rem,4.4cqw,2.25rem)] type-title text-warn">Foi o driver da rede</p>
        <p className="mt-2 text-[clamp(0.85rem,2.6cqw,1.05rem)] leading-snug text-foreground/80">Atualize esse primeiro.</p>
      </div>
    </div>
  );
}

/** Ferramentas: a pesquisa achando o que o Windows esconde. */
function ToolsArt() {
  return (
    <div className="absolute inset-0 grid content-center bg-[radial-gradient(90%_130%_at_50%_0%,#2b2a63,#15152c_58%,#0d0d18)] px-[7%]">
      <p className="flex h-[clamp(3rem,13cqw,4.5rem)] items-center gap-4 rounded-full border border-white/20 bg-black/40 px-6 text-[clamp(1.1rem,4cqw,1.75rem)] font-semibold">
        <Search className="size-[1.1em] shrink-0 text-flame" />
        <span>
          .minecraft
          <span className={cn(styles.type, "ml-0.5 inline-block h-[1em] w-0.5 translate-y-[0.15em] bg-flame-core")} />
        </span>
      </p>
      <ul className="mt-4 px-6 text-[clamp(0.85rem,2.7cqw,1.05rem)]">
        {[
          { name: ".minecraft", where: "AppData\\Roaming", Icon: Folder },
          { name: "options.txt", where: ".minecraft", Icon: File },
        ].map(({ name, where, Icon }) => (
          <li key={name} className="flex items-center gap-4 border-b border-white/10 py-[2.2%] last:border-0">
            <Icon className="size-[1.2em] shrink-0 text-flame" />
            <span className="font-semibold">{name}</span>
            <span className="ml-auto truncate text-foreground/70">{where}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const ART: Record<GroupId, () => ReactNode> = { jogo: PlayArt, desempenho: RiskArt, sensores: SensorsArt, diagnostico: CauseArt, ferramentas: ToolsArt };

/** A mostra de um grupo de recursos: desenho com valores de exemplo. */
export function GroupArt({ group, className }: { group: GroupId; className?: string }) {
  const Art = ART[group];
  return (
    <OnScreen className={cn(styles.art, "@container relative overflow-clip rounded-3xl bg-card inset-ring inset-ring-white/8 sm:rounded-4xl", className)}>
      <Art />
    </OnScreen>
  );
}
