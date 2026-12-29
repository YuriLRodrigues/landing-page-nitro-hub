import { Photo } from "@/components/ui/photo";

import app from "@/assets/app-overlay.webp";
import type { GroupId } from "@/lib/features";
import { cn } from "@/lib/utils";

import styles from "./everything-section.module.css";

/** A tela de verdade do app, saindo de trás da lista. */
function OverlayArt() {
  return (
    <div className={styles.screen}>
      <Photo src={app} alt="Página Overlay do NITRO HUB: modelos prontos de overlay e a prévia por cima de um jogo" />
    </div>
  );
}

/** Stress test: a temperatura sobe até o limite e o teste para. Desenha uma vez, a cada vez que o grupo abre. */
function StressArt() {
  return (
    <div className="absolute inset-0 px-5 pt-6 sm:px-8" aria-hidden>
      <div className="relative h-full">
        <div className="absolute inset-x-0 top-[24%] border-t border-dashed border-warn/70" />
        <p className="absolute top-[24%] left-0 -translate-y-full pb-1.5 text-sm font-semibold text-warn type-data">Limite 85 °C</p>
        <div className={styles.drawOuter}>
          <div className={styles.drawInner}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
              <defs>
                <linearGradient id="stress-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0.2" stopColor="var(--primary)" stopOpacity="0.55" />
                  <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 86 C7 85 9 70 15 62 S26 50 33 46 S46 37 52 32 S61 26 66 24 C69 42 73 62 80 70 S93 79 100 80 V100 H0Z" fill="url(#stress-fill)" />
              <path
                d="M0 86 C7 85 9 70 15 62 S26 50 33 46 S46 37 52 32 S61 26 66 24 C69 42 73 62 80 70 S93 79 100 80"
                fill="none"
                stroke="var(--primary-soft)"
                strokeWidth="3"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
        <div className={cn(styles.late, "absolute top-[24%] left-[66%]")}>
          <span className="absolute size-3.5 -translate-1/2 rounded-full bg-warn ring-4 ring-warn/25" />
          <p className="absolute bottom-3.5 left-0 -translate-x-1/2 text-base font-bold whitespace-nowrap sm:text-xl">Parou sozinho</p>
        </div>
      </div>
    </div>
  );
}

const SENSORS = [
  { name: "CPU", value: "71", unit: "°C", level: 0.71 },
  { name: "GPU", value: "86", unit: "°C", level: 0.9, hot: true },
  { name: "RAM", value: "17,4", unit: "GB", level: 0.54 },
  { name: "Ventoinha", value: "1.480", unit: "RPM", level: 0.62 },
  { name: "Consumo", value: "212", unit: "W", level: 0.78 },
];

/** Uma coluna por sensor. Amarela, só a que passou do limite do alerta. */
function SensorsArt() {
  return (
    <div className="absolute inset-0 grid grid-cols-4 gap-2 px-5 pt-6 sm:grid-cols-5 sm:gap-4 sm:px-8 sm:pt-8" aria-hidden>
      {SENSORS.map(({ name, value, unit, level, hot }, index) => (
        <div key={name} className="flex min-w-0 flex-col max-sm:last:hidden">
          <div className="relative min-h-0 flex-1 overflow-clip rounded-lg bg-white/5 sm:rounded-xl">
            <div className="absolute inset-0 origin-bottom" style={{ transform: `scaleY(${level})` }}>
              <div
                className={cn(styles.breathe, "size-full bg-linear-to-t", hot ? "from-warn/25 to-warn" : "from-primary/20 to-primary")}
                style={{ animationDelay: `${index * -0.9}s` }}
              />
            </div>
          </div>
          <p className="mt-2.5 truncate text-xs text-muted-foreground sm:text-sm">{name}</p>
          <p className={cn("text-base leading-tight font-bold whitespace-nowrap type-data sm:text-2xl", hot && "text-warn")}>
            {value}
            <span className="ml-0.5 text-[0.6em] font-semibold">{unit}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

const CHECKS = [
  { name: "Espaço nos discos", ok: true },
  { name: "Saúde dos SSDs", ok: true },
  { name: "Temperaturas", ok: true },
  { name: "Driver de vídeo", ok: true },
  { name: "Muita coisa abrindo junto", ok: false },
  { name: "Ponto de restauração", ok: true },
];

/** Check-up: a nota e, item por item, o que está bem e o que pede atenção. */
function CheckUpArt() {
  return (
    <div className="absolute inset-0 flex items-center gap-5 px-5 pt-4 sm:gap-12 sm:px-8" aria-hidden>
      <div className="shrink-0">
        <p className="text-[clamp(4.5rem,11vw,9.5rem)] type-display leading-[0.85]">82</p>
        <p className="mt-3 text-sm text-muted-foreground max-sm:max-w-20">Nota do PC, de 0 a 100</p>
      </div>
      <ul className="min-w-0 flex-1 space-y-2 text-sm sm:text-base lg:space-y-3 lg:text-lg">
        {CHECKS.map(({ name, ok }, index) => (
          <li key={name} className={cn(styles.check, "flex items-center gap-2.5 sm:gap-3.5")} style={{ animationDelay: `${150 + index * 130}ms` }}>
            <span className={cn("size-2.5 shrink-0 rounded-full", ok ? "bg-ok" : "bg-warn")} />
            <span className={ok ? "text-foreground/80" : "font-bold text-warn"}>{name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const COLS = 48;
const ROWS = 22;
const FREE = -1;
/** Mapa do disco, como o do desfragmentador antigo. 0: arquivo que fica; 1 a 3: sobras, que saem em três levas; -1: livre. */
const BLOCKS = Array.from({ length: COLS * ROWS }, (_, i) => {
  const x = i % COLS;
  const y = Math.floor(i / COLS);
  const noise = ((((x + y * 5) >> 1) * 73 + y * 151 + ((((x + y * 3) >> 1) * y) % 7) * 31) % 97) / 97;
  const kind = noise < 0.4 ? 0 : noise < 0.5 ? 1 : noise < 0.6 ? 2 : noise < 0.69 ? 3 : FREE;
  return { x, y, kind };
});

/** O livre também fica por baixo das sobras: é o que aparece quando elas saem. */
function layer(kind: number) {
  return BLOCKS.filter((b) => (kind === FREE ? b.kind !== 0 : b.kind === kind))
    .map(({ x, y }) => `M${x * 10 + 1} ${y * 10 + 1}h8v8h-8z`)
    .join("");
}

/** Limpeza: as sobras espalhadas pelo disco somem e o que é seu fica. */
function DiskArt() {
  return (
    <div className="absolute inset-0 flex flex-col px-5 pt-6 sm:px-8 sm:pt-7" aria-hidden>
      <div className="relative min-h-0 flex-1 overflow-clip rounded-lg">
        {[FREE, 0, 1, 2, 3].map((kind) => (
          <svg
            key={kind}
            viewBox={`0 0 ${COLS * 10} ${ROWS * 10}`}
            preserveAspectRatio="xMidYMid slice"
            className={cn("absolute inset-0 size-full", kind > 0 && styles.junk)}
            style={kind > 0 ? { animationDelay: `${(kind - 1) * 0.5}s` } : undefined}
          >
            <path d={layer(kind)} fill={kind > 0 ? "var(--primary-soft)" : kind === 0 ? "var(--primary-strong)" : "white"} opacity={kind > 0 ? 1 : kind === 0 ? 0.7 : 0.07} />
          </svg>
        ))}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        {[
          ["bg-primary-strong/70", "Seus arquivos"],
          ["bg-primary-soft", "Sobras e temporários"],
          ["bg-white/10", "Livre"],
        ].map(([color, name]) => (
          <span key={name} className="flex items-center gap-2">
            <span className={cn("size-2.5", color)} />
            {name}
          </span>
        ))}
      </p>
    </div>
  );
}

export const GOAL_ART: Record<GroupId, () => React.ReactNode> = {
  jogo: OverlayArt,
  desempenho: StressArt,
  sensores: SensorsArt,
  diagnostico: CheckUpArt,
  ferramentas: DiskArt,
};
