import { cn } from "@/lib/utils";

const WIDTH = 1920;
const HEIGHT = 200;
const STEP = 12;

/** Alturas irregulares, mas sempre as mesmas. Uma chama só atrasou. */
const flames = Array.from({ length: WIDTH / STEP }, (_, i) => {
  const wave = 0.5 + 0.28 * Math.sin(i * 0.37) + 0.16 * Math.sin(i * 1.93 + 1) + 0.12 * Math.sin(i * 4.1);
  return { x: i * STEP + STEP / 2, height: 34 + wave * 62 };
});
const LATE = 107;

/** Chama em gota: larga embaixo, some na ponta. */
const drop = (x: number, height: number) =>
  `M${x - 4.2} ${HEIGHT}Q${x - 3.4} ${(HEIGHT - height * 0.55).toFixed(1)} ${x} ${(HEIGHT - height).toFixed(1)}Q${x + 3.4} ${(HEIGHT - height * 0.55).toFixed(1)} ${x + 4.2} ${HEIGHT}Z`;

const onTime = flames
  .filter((_, i) => i !== LATE)
  .map(({ x, height }) => drop(x, height))
  .join("");
const late = drop(flames[LATE]?.x ?? 0, 178);

/** O anel do topo desenrolado em linha reta, parado: fecha a página e as páginas internas. Só decoração. */
export function FlameFloor({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-[200px] w-full", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="floor-clean" gradientUnits="userSpaceOnUse" x1="0" y1={HEIGHT} x2="0" y2={HEIGHT - 100}>
          <stop offset="0" stopColor="var(--flame-core)" />
          <stop offset="0.22" stopColor="var(--flame)" />
          <stop offset="0.62" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="floor-late" gradientUnits="userSpaceOnUse" x1="0" y1={HEIGHT} x2="0" y2="20">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="0.35" stopColor="var(--warn)" />
          <stop offset="1" stopColor="var(--warn)" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="floor-haze" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--primary)" stopOpacity="0.45" />
          <stop offset="0.6" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill="url(#floor-haze)" />
      <path d={onTime} fill="url(#floor-clean)" />
      <path d={late} fill="url(#floor-late)" />
    </svg>
  );
}
